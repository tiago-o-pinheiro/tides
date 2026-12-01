import { epochDayFromDayKey, weatherFamily, type DaylightTrend } from '@tides/astro'
import { createSeededRng, fnv1a } from '@tides/patterns'
import {
  JOURNAL_PROMPTS,
  type JournalPrompt,
  type JournalPromptRequirement,
} from '@tides/translations'

export const PROMPT_NO_REPEAT_MAX_DAYS = 30
export const PROMPT_RAIN_READING_MAX_AGE_MS = 30 * 60 * 1000

const RESTLESS_MOOD_SLOT = 3
const SAD_MOOD_SLOT = 4
const GENTLE_MOOD_SLOTS: ReadonlySet<number> = new Set([RESTLESS_MOOD_SLOT, SAD_MOOD_SLOT])

export type PromptWeatherReading = {
  weatherCode: number | null
  isLive: boolean
  ageMs: number
}

export type ShownPrompt = {
  dayKey: string
  promptId: string
}

export type DailyPromptInput = {
  userSalt: number
  localDayKey: string
  moodSlot: number | null
  weather: PromptWeatherReading | null
  daylightTrend: DaylightTrend | null
  history: readonly ShownPrompt[]
  catalog?: readonly JournalPrompt[]
}

export const promptSaltOf = (userId: string): number => fnv1a(userId)

export const localCalendarDayKey = (now: Date): string =>
  [
    String(now.getFullYear()).padStart(4, '0'),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-')

const isRainingNow = (weather: PromptWeatherReading | null): boolean => {
  if (weather === null || !weather.isLive) return false
  if (!(weather.ageMs >= 0 && weather.ageMs <= PROMPT_RAIN_READING_MAX_AGE_MS)) return false
  const family = weatherFamily(weather.weatherCode)
  return family === 'rain' || family === 'storm'
}

const requirementHolds = (
  requirement: JournalPromptRequirement,
  input: DailyPromptInput,
): boolean => {
  switch (requirement) {
    case 'none':
      return true
    case 'rain':
      return isRainingNow(input.weather)
    case 'daylight:shortening':
      return input.daylightTrend === 'shortening'
    case 'daylight:lengthening':
      return input.daylightTrend === 'lengthening'
  }
}

const eligiblePromptsFor = (input: DailyPromptInput): readonly JournalPrompt[] => {
  const gentleOnly = input.moodSlot !== null && GENTLE_MOOD_SLOTS.has(input.moodSlot)
  return (input.catalog ?? JOURNAL_PROMPTS).filter(
    (prompt) => (!gentleOnly || prompt.lowIntensitySafe) && requirementHolds(prompt.requires, input),
  )
}

type DatedShownPrompt = ShownPrompt & { daysAgo: number }

const earlierShownPrompts = (
  history: readonly ShownPrompt[],
  today: number,
): readonly DatedShownPrompt[] =>
  history
    .map((shown) => ({ ...shown, daysAgo: today - epochDayFromDayKey(shown.dayKey) }))
    .filter((shown) => Number.isFinite(shown.daysAgo) && shown.daysAgo > 0)
    .sort((first, second) => first.daysAgo - second.daysAgo)

export const rememberShownPrompt = (
  history: readonly ShownPrompt[],
  shown: ShownPrompt,
): ShownPrompt[] => {
  const today = epochDayFromDayKey(shown.dayKey)
  const kept = history.filter((earlier) => {
    const daysAgo = today - epochDayFromDayKey(earlier.dayKey)
    return Number.isFinite(daysAgo) && daysAgo > 0 && daysAgo <= PROMPT_NO_REPEAT_MAX_DAYS
  })
  return [...kept, shown]
}

export const selectDailyPrompt = (input: DailyPromptInput): JournalPrompt | null => {
  const eligible = eligiblePromptsFor(input)
  if (eligible.length === 0) return null

  const today = epochDayFromDayKey(input.localDayKey)
  if (!Number.isFinite(today)) return null

  const noRepeatDays = Math.min(PROMPT_NO_REPEAT_MAX_DAYS, eligible.length - 1)
  const earlier = earlierShownPrompts(input.history, today)
  const recentIds = new Set(
    earlier.filter((shown) => shown.daysAgo <= noRepeatDays).map((shown) => shown.promptId),
  )
  const unrepeated = eligible.filter((prompt) => !recentIds.has(prompt.id))

  const previousId = earlier[0]?.promptId
  const previousFamily = (input.catalog ?? JOURNAL_PROMPTS).find(
    (prompt) => prompt.id === previousId,
  )?.family
  const varied = unrepeated.filter((prompt) => prompt.family !== previousFamily)

  const pool = varied.length > 0 ? varied : unrepeated.length > 0 ? unrepeated : eligible
  const pickIndex = createSeededRng(`${input.userSalt}:${input.localDayKey}`).nextInt(pool.length)
  return pool[pickIndex] ?? null
}
