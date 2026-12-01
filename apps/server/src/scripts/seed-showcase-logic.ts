import { createSeededRng, dayKeyToEpochDay, type SeededRng } from '@tides/patterns'
import { Models } from '@tides/models'
import { type Station } from './seed-journey-content'
import { type MoodSlot } from './seed-mood-slot'
import { type SeedWeather } from './seed-journey-logic'

const { MOOD_INTENSITY } = Models

export const DENSE_WINDOW_DAYS = 150
export const DENSE_ENTRY_PROBABILITY = 0.78
export const SPARSE_ENTRY_PROBABILITY = 0.35
export const REFLECTION_NO_REPEAT_DAYS = 21

export const CLOUD_AMPLITUDE = 0.92
export const LUNAR_AMPLITUDE = 1.18
export const INTENSITY_NOISE = 0.78

export const INTENSITY_CENTER = 2.7

const CLOUD_CENTER_PCT = 50
const CLOUD_SPREAD_PCT = 28.9
const TWO_PI = Math.PI * 2

export type AnniversaryPeriod = 'week' | 'month' | 'year'
export type ShowcaseAnchor = 'today' | AnniversaryPeriod

export type LocalDay = { y: number; m: number; d: number }

export const toLocalDay = (date: Date): LocalDay => ({
  y: date.getFullYear(),
  m: date.getMonth(),
  d: date.getDate(),
})

export const localDayKeyOf = (day: LocalDay): string =>
  `${String(day.y).padStart(4, '0')}-${String(day.m + 1).padStart(2, '0')}-${String(day.d).padStart(2, '0')}`

const lastDayOfMonth = (year: number, monthZeroBased: number): number =>
  new Date(year, monthZeroBased + 1, 0).getDate()

/**
 * Ported verbatim from apps/mobile/src/modules/tides/anniversary.ts. The card
 * only matches an entry whose local calendar day equals this, end-of-month
 * clamp included, so a hand-rolled `now - 365` silently seeds a day the app
 * will never surface.
 */
export const targetLocalDayFor = (today: LocalDay, period: AnniversaryPeriod): LocalDay => {
  if (period === 'week') return toLocalDay(new Date(today.y, today.m, today.d - 7))
  if (period === 'month') {
    const targetMonth = today.m - 1
    const targetYear = targetMonth < 0 ? today.y - 1 : today.y
    const normalisedMonth = (targetMonth + 12) % 12
    return { y: targetYear, m: normalisedMonth, d: Math.min(today.d, lastDayOfMonth(targetYear, normalisedMonth)) }
  }
  const targetYear = today.y - 1
  return { y: targetYear, m: today.m, d: Math.min(today.d, lastDayOfMonth(targetYear, today.m)) }
}

export const anniversaryDayKeys = (now: Date): Record<AnniversaryPeriod, string> => {
  const today = toLocalDay(now)
  return {
    week: localDayKeyOf(targetLocalDayFor(today, 'week')),
    month: localDayKeyOf(targetLocalDayFor(today, 'month')),
    year: localDayKeyOf(targetLocalDayFor(today, 'year')),
  }
}

export const weekdayOfDayKey = (localDayKey: string): number => {
  const [year, month, day] = localDayKey.split('-').map(Number)
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1)).getUTCDay()
}

export type ShowcaseLocale = 'en' | 'es' | 'pt-br'

type WeekdayRules = {
  readonly names: readonly RegExp[]
  readonly weekend: RegExp
  readonly monday: RegExp
}

const WEEKDAY_RULES: Record<ShowcaseLocale, WeekdayRules> = {
  en: {
    names: ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].map(
      (name) => new RegExp(`\\b${name}\\b`),
    ),
    weekend: /\bweekends?\b/,
    monday: /\bmonday\b/,
  },
  es: {
    names: [/\bdomingo\b/, /\blunes\b/, /\bmartes\b/, /\bmi[eé]rcoles\b/, /\bjueves\b/, /\bviernes\b/, /\bs[aá]bado\b/],
    weekend: /\bfin(es)? de semana\b/,
    monday: /\blunes\b/,
  },
  'pt-br': {
    names: [
      /\bdomingo\b/,
      /\b(de|desde|da|na|do) segunda(-feira)?\b|\bsegunda-feira\b/,
      /\bter[cç]a(-feira)?\b/,
      /\bquarta(-feira)?\b/,
      /\bquinta(-feira)?\b/,
      /\bsexta(-feira)?\b/,
      /\bs[aá]bado\b/,
    ],
    weekend: /\bfins? de semana\b/,
    monday: /\b(de|desde|da|na|do) segunda(-feira)?\b|\bsegunda-feira\b/,
  },
}
const ALL_WEEKDAYS: readonly number[] = [0, 1, 2, 3, 4, 5, 6]

/**
 * A line that names a weekday reads as a mistake on the wrong one. The rules
 * live here rather than in the content file, which belongs to the psychologist.
 */
export const reflectionWeekdays = (
  reflection: string,
  locale: ShowcaseLocale = 'en',
): readonly number[] => {
  const rules = WEEKDAY_RULES[locale]
  const lower = reflection.toLowerCase()
  if (rules.weekend.test(lower)) return [0, 6]
  if (rules.monday.test(lower)) return [2, 3, 4, 5]
  const named = rules.names.findIndex((name) => name.test(lower))
  if (named < 0) return ALL_WEEKDAYS
  return ALL_WEEKDAYS.filter((weekday) => weekday !== named)
}

export type ShowcaseDaySelection = {
  localDayKey: string
  offsetDays: number
  band: 'dense' | 'sparse'
  anchor: ShowcaseAnchor | null
}

const dayRng = (userId: string, localDayKey: string): SeededRng =>
  createSeededRng(`seed-showcase:day:${userId}:${localDayKey}`)

const captureRng = (userId: string, localDayKey: string): SeededRng =>
  createSeededRng(`seed-showcase:capture:${userId}:${localDayKey}`)

const gaussian = (rng: SeededRng): number => {
  let u = 0
  let v = 0
  while (u === 0) u = rng.next()
  while (v === 0) v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TWO_PI * v)
}

const randIn = (rng: SeededRng, min: number, max: number, decimals = 1): number => {
  const factor = 10 ** decimals
  return Math.round((min + rng.next() * (max - min)) * factor) / factor
}

const pickFrom = <T,>(rng: SeededRng, pool: readonly T[]): T => {
  const value = pool[rng.nextInt(pool.length)]
  if (value === undefined) throw new Error('pickFrom called with an empty pool')
  return value
}

const clamp = (value: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, value))

export const selectShowcaseDays = (input: {
  userId: string
  now: Date
  days: number
}): ShowcaseDaySelection[] => {
  const { userId, now, days } = input
  const today = toLocalDay(now)
  const anniversaries = anniversaryDayKeys(now)
  const anchorByKey = new Map<string, ShowcaseAnchor>([
    [anniversaries.year, 'year'],
    [anniversaries.month, 'month'],
    [anniversaries.week, 'week'],
    [localDayKeyOf(today), 'today'],
  ])

  const selected: ShowcaseDaySelection[] = []
  for (let offsetDays = days - 1; offsetDays >= 0; offsetDays -= 1) {
    const localDayKey = localDayKeyOf(toLocalDay(new Date(today.y, today.m, today.d - offsetDays)))
    const band = offsetDays < DENSE_WINDOW_DAYS ? 'dense' : 'sparse'
    const anchor = anchorByKey.get(localDayKey) ?? null
    const probability = band === 'dense' ? DENSE_ENTRY_PROBABILITY : SPARSE_ENTRY_PROBABILITY
    if (anchor === null && dayRng(userId, localDayKey).next() >= probability) continue
    selected.push({ localDayKey, offsetDays, band, anchor })
  }
  return selected
}

export const showcaseCapturedAt = (userId: string, localDayKey: string): Date => {
  const rng = captureRng(userId, localDayKey)
  const hour = 18 + rng.nextInt(3)
  const minute = rng.nextInt(60)
  return new Date(`${localDayKey}T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00.000Z`)
}

/**
 * Same reconstruction `assemblePatternInput` performs on the stored snapshot,
 * so the planted lunar signal is expressed in the exact angle the detector will
 * later read back. Deriving it any other way plants against a different series.
 */
export const moonAngleFromPhase = (phase: { illumination: number; waxing: boolean }): number => {
  const arcFromNew = Math.acos(1 - 2 * clamp(phase.illumination, 0, 1))
  return phase.waxing ? arcFromNew : TWO_PI - arcFromNew
}

const STATION_BY_INTENSITY = new Map<number, Station>(
  (Object.keys(MOOD_INTENSITY) as Station[]).map((station) => [MOOD_INTENSITY[station], station]),
)

const weatherFor = (rng: SeededRng, capturedAt: Date): SeedWeather => {
  const month = capturedAt.getUTCMonth()
  const warm = month >= 4 && month <= 9
  const temperatureC = warm ? randIn(rng, 18, 32) : randIn(rng, 4, 17)
  const cloudCoverPct = Math.round(randIn(rng, 0, 100, 0))
  const precipitationMm = cloudCoverPct > 60 ? randIn(rng, 0, 8, 1) : 0
  const weatherCode =
    precipitationMm > 0 ? pickFrom(rng, [51, 53, 61, 63, 80]) : pickFrom(rng, [0, 1, 2, 3])
  return {
    temperatureC,
    apparentTemperatureC: Math.round((temperatureC + randIn(rng, -2, 2)) * 10) / 10,
    weatherCode,
    cloudCoverPct,
    precipitationMm,
    humidityPct: Math.round(randIn(rng, 35, 95, 0)),
    pressureHpa: randIn(rng, 995, 1030),
    windSpeedMs: randIn(rng, 0.5, 9),
    isDay: false,
    uvIndexMax: warm ? randIn(rng, 4, 9) : randIn(rng, 0, 4),
  }
}

export type ShowcaseDay = {
  localDayKey: string
  offsetDays: number
  band: 'dense' | 'sparse'
  anchor: ShowcaseAnchor | null
  capturedAt: Date
  station: Station
  intensity: Models.MoodIntensity
  moodSlot: MoodSlot
  weather: SeedWeather
}

export type ShowcaseStory = {
  readonly scoreOffset: (offsetDays: number) => number
}

export const buildShowcaseDay = (input: {
  userId: string
  selection: ShowcaseDaySelection
  moonAngleRadians: number
  story?: ShowcaseStory
}): ShowcaseDay => {
  const { userId, selection, moonAngleRadians, story } = input
  const capturedAt = showcaseCapturedAt(userId, selection.localDayKey)
  const rng = createSeededRng(`seed-showcase:entry:${userId}:${selection.localDayKey}`)

  const weather = weatherFor(rng, capturedAt)
  const cloudZ = (weather.cloudCoverPct - CLOUD_CENTER_PCT) / CLOUD_SPREAD_PCT
  const lunar = Math.cos(moonAngleRadians - Math.PI)
  const baseScore =
    cloudZ * CLOUD_AMPLITUDE + lunar * LUNAR_AMPLITUDE + gaussian(rng) * INTENSITY_NOISE
  const score = story === undefined ? baseScore : baseScore + story.scoreOffset(selection.offsetDays)
  const intensity = Math.round(clamp(INTENSITY_CENTER + score, 1, 5)) as Models.MoodIntensity
  const station = STATION_BY_INTENSITY.get(intensity) ?? 'steady'

  const slotJitter = pickFrom(rng, [-1, 0, 0, 0, 1])
  const moodSlot = clamp(intensity - 1 + slotJitter, 0, 4) as MoodSlot

  return { ...selection, capturedAt, station, intensity, moodSlot, weather }
}

export type ReflectionAssignmentInput = {
  userId: string
  days: readonly Pick<ShowcaseDay, 'localDayKey' | 'station' | 'anchor'>[]
  pools: Record<Station, readonly string[]>
  anniversaryLines: Record<AnniversaryPeriod, string>
  todayLine: string
  locale?: ShowcaseLocale
}

/**
 * The 21-day window is the whole point: a reader scrolling Journey sees three
 * weeks at a time, and a repeated sentence inside that reach reads as a seeded
 * fixture rather than a life.
 */
export const assignShowcaseReflections = (
  input: ReflectionAssignmentInput,
): Map<string, string> => {
  const { userId, days, pools, anniversaryLines, todayLine, locale = 'en' } = input
  const assigned = new Map<string, string>()
  const lastUsedEpochDay = new Map<string, number>()
  const ordered = [...days].sort((a, b) => (a.localDayKey < b.localDayKey ? -1 : 1))

  for (const day of ordered) {
    const epochDay = dayKeyToEpochDay(day.localDayKey)
    if (day.anchor !== null) {
      const line = day.anchor === 'today' ? todayLine : anniversaryLines[day.anchor]
      assigned.set(day.localDayKey, line)
      lastUsedEpochDay.set(line, epochDay)
      continue
    }

    const weekday = weekdayOfDayKey(day.localDayKey)
    const compatible = pools[day.station].filter((line) =>
      reflectionWeekdays(line, locale).includes(weekday),
    )
    const candidates = compatible.length > 0 ? compatible : pools[day.station]
    const fresh = candidates.filter((line) => {
      const last = lastUsedEpochDay.get(line)
      return last === undefined || epochDay - last >= REFLECTION_NO_REPEAT_DAYS
    })

    const line =
      fresh.length > 0
        ? pickFrom(createSeededRng(`seed-showcase:reflection:${userId}:${day.localDayKey}`), fresh)
        : [...candidates].sort(
            (a, b) => (lastUsedEpochDay.get(a) ?? -Infinity) - (lastUsedEpochDay.get(b) ?? -Infinity),
          )[0]

    if (line === undefined) throw new Error(`no reflection available for ${day.localDayKey}`)
    assigned.set(day.localDayKey, line)
    lastUsedEpochDay.set(line, epochDay)
  }

  return assigned
}
