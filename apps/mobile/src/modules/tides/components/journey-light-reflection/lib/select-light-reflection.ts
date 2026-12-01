import { type PhaseName } from '@tides/astro'
import { type Models } from '@tides/models'
import { type TranslationKey } from '@tides/translations'
import { isCarryingMore } from '../../../awareness'
import { localDateString } from '../../../lib/local-date'

export { localDateString }

export type LightCategory = 'recap' | 'invite'

export type LightReflectionEntry = {
  id: string
  capturedAt: string
  intensity: number
  moodSlot: number | null
  weather: Models.WeatherSnapshot | null
}

export type LightMoon = {
  phase: PhaseName
  illumination: number
  waxing: boolean
}

export type LightReflectionState = {
  localDate: string
  category: LightCategory
  key: TranslationKey
  weekdayIndex?: number
}

export type LightReflection = {
  category: LightCategory
  key: TranslationKey
  weekdayIndex?: number
}

export type SelectLightReflectionInput = {
  entries: readonly LightReflectionEntry[]
  moon: LightMoon
  now: Date
  lastShown: LightReflectionState | null
  carryingMoreStandsBack?: boolean
  omitSuperlatives?: boolean
}

export type SelectLightReflectionResult = {
  reflection: LightReflection | null
  shouldPersist: boolean
}

const DAY_MS = 86_400_000
const CARRYING_MORE_KEY: TranslationKey = 'journey.light.recap.carrying-more'
const SUPERLATIVE_RECAP_KEYS: readonly TranslationKey[] = [
  'journey.light.recap.heaviest-day',
  'journey.light.recap.heaviest-today',
  'journey.light.recap.lightest-day',
  'journey.light.recap.lightest-today',
]

const RETIRED_RECAP_KEY = 'journey.light.recap.returning'

export const isSuperlativeRecapKey = (key: TranslationKey): boolean => SUPERLATIVE_RECAP_KEYS.includes(key)

export const RECAP_WINDOW_DAYS = 30
export const RECAP_MIN_ENTRIES = 5
export const RECAP_RECENCY_DAYS = 7
const INVITE_MIN_ENTRIES = 1

const QUARTER_LOW = 0.35
const QUARTER_HIGH = 0.65

export const RAIN_MM = 0.5
const OVERCAST_PCT = 80
const CLEAR_PCT = 35
const LOW_WIND_MS = 2.5
const WINDY_MS = 8
export const WARM_C = 26

const RAIN_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
])

type Weather = Models.WeatherSnapshot

export type DatedEntry = LightReflectionEntry & { at: Date }

export const daysAgo = (now: Date, at: Date): number =>
  (now.getTime() - at.getTime()) / DAY_MS

const startOfLocalWeek = (date: Date): Date => {
  const start = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const mondayIndex = (start.getDay() + 6) % 7
  start.setDate(start.getDate() - mondayIndex)
  return start
}

export const toDated = (entries: readonly LightReflectionEntry[]): DatedEntry[] =>
  entries
    .map((entry) => ({ ...entry, at: new Date(entry.capturedAt) }))
    .filter((entry) => !Number.isNaN(entry.at.getTime()))

const heaviness = (entry: DatedEntry): number => entry.moodSlot ?? 0

export const clearExtreme = (
  days: readonly DatedEntry[],
  direction: 'heavy' | 'light',
): DatedEntry | null => {
  const valenced = days.filter((entry) => entry.moodSlot !== null)
  if (valenced.length < 2) return null
  const sorted = [...valenced].sort((a, b) =>
    direction === 'heavy'
      ? heaviness(b) - heaviness(a)
      : heaviness(a) - heaviness(b),
  )
  const top = sorted[0]
  const second = sorted[1]
  if (top === undefined || second === undefined) return null
  if (heaviness(top) === heaviness(second)) return null
  if (direction === 'heavy' && heaviness(top) < 3) return null
  if (direction === 'light' && heaviness(top) > 1) return null
  return top
}

const slots = (days: readonly DatedEntry[]): number[] =>
  days
    .filter((entry) => entry.moodSlot !== null)
    .map((entry) => entry.moodSlot as number)

const isWideRange = (days: readonly DatedEntry[]): boolean => {
  const values = slots(days)
  if (values.length < 3) return false
  return Math.max(...values) - Math.min(...values) >= 3
}

const isSteady = (window: readonly DatedEntry[]): boolean => {
  const values = slots(window)
  if (values.length < RECAP_MIN_ENTRIES) return false
  return Math.max(...values) - Math.min(...values) <= 1
}

const isCalmerRange = (window: readonly DatedEntry[]): boolean => {
  const values = slots(window)
  if (values.length < RECAP_MIN_ENTRIES) return false
  const calm = values.filter((value) => value <= 1).length
  return calm > values.length / 2
}

const recap = (key: TranslationKey, weekdayIndex?: number): LightReflection => ({
  category: 'recap',
  key,
  ...(weekdayIndex !== undefined ? { weekdayIndex } : {}),
})

const buildRecap = (input: SelectLightReflectionInput): LightReflection | null => {
  const { now } = input
  const dated = toDated(input.entries)
  const inWindow = dated.filter((entry) => {
    const age = daysAgo(now, entry.at)
    return age >= 0 && age <= RECAP_WINDOW_DAYS
  })
  if (inWindow.length < RECAP_MIN_ENTRIES) return null

  const newest = inWindow.reduce((latest, entry) =>
    entry.at > latest.at ? entry : latest,
  )
  if (daysAgo(now, newest.at) > RECAP_RECENCY_DAYS) return null

  const weekStart = startOfLocalWeek(now)
  const thisWeek = inWindow.filter((entry) => entry.at >= weekStart)

  const today = localDateString(now)

  const heaviest = input.omitSuperlatives ? null : clearExtreme(thisWeek, 'heavy')
  if (heaviest) {
    return localDateString(heaviest.at) === today
      ? recap('journey.light.recap.heaviest-today')
      : recap('journey.light.recap.heaviest-day', heaviest.at.getDay())
  }

  const lightest = input.omitSuperlatives ? null : clearExtreme(thisWeek, 'light')
  if (lightest) {
    return localDateString(lightest.at) === today
      ? recap('journey.light.recap.lightest-today')
      : recap('journey.light.recap.lightest-day', lightest.at.getDay())
  }

  if (!input.carryingMoreStandsBack && isCarryingMore(input.entries, now)) {
    return recap('journey.light.recap.carrying-more')
  }
  if (isWideRange(thisWeek)) return recap('journey.light.recap.varied-week')
  if (isSteady(inWindow)) return recap('journey.light.recap.steadiest-stretch')
  if (isCalmerRange(inWindow)) return recap('journey.light.recap.calmer-range')

  return null
}

const isRainy = (weather: Weather | null): boolean => {
  if (!weather) return false
  if (weather.precipitationMm !== null && weather.precipitationMm >= RAIN_MM) {
    return true
  }
  return weather.weatherCode !== null && RAIN_CODES.has(weather.weatherCode)
}

const isOvercast = (weather: Weather): boolean =>
  weather.cloudCoverPct !== null && weather.cloudCoverPct >= OVERCAST_PCT

const isLowWind = (weather: Weather): boolean =>
  weather.windSpeedMs !== null && weather.windSpeedMs <= LOW_WIND_MS

const isClear = (weather: Weather): boolean =>
  weather.cloudCoverPct !== null &&
  weather.cloudCoverPct <= CLEAR_PCT &&
  !isRainy(weather)

const isWarm = (weather: Weather): boolean =>
  weather.temperatureC !== null && weather.temperatureC >= WARM_C

const presentWeather = (
  weathers: readonly (Weather | null)[],
  count: number,
): Weather[] =>
  weathers.filter((weather): weather is Weather => weather !== null).slice(0, count)

const isRainRun = (weathers: readonly (Weather | null)[]): boolean =>
  weathers.slice(0, 5).filter(isRainy).length >= 3

const isGreyStill = (weathers: readonly (Weather | null)[]): boolean => {
  const recent = presentWeather(weathers, 4)
  if (recent.length < 2) return false
  return recent.filter((weather) => isOvercast(weather) && isLowWind(weather)).length >= 2
}

const isFirstWarm = (weathers: readonly (Weather | null)[]): boolean => {
  const today = weathers[0]
  if (!today || !isWarm(today) || !isClear(today)) return false
  const prior = presentWeather(weathers.slice(1), 3)
  if (prior.length < 1) return false
  return prior.every((weather) => !isWarm(weather))
}

const isHeat = (weathers: readonly (Weather | null)[]): boolean => {
  const recent = presentWeather(weathers, 3)
  if (recent.length < 2) return false
  return recent.every(isWarm)
}

const isWindy = (weathers: readonly (Weather | null)[]): boolean => {
  const today = weathers[0]
  return (
    today !== null &&
    today !== undefined &&
    today.windSpeedMs !== null &&
    today.windSpeedMs >= WINDY_MS
  )
}

const isFullMoon = (moon: LightMoon): boolean => moon.phase === 'full'

const isNewMoon = (moon: LightMoon): boolean => moon.phase === 'new'

const isMidMoon = (moon: LightMoon): boolean =>
  moon.illumination >= QUARTER_LOW && moon.illumination <= QUARTER_HIGH

const invite = (key: TranslationKey): LightReflection => ({
  category: 'invite',
  key,
})

const buildInvite = (input: SelectLightReflectionInput): LightReflection | null => {
  const { entries, moon } = input
  if (entries.length < INVITE_MIN_ENTRIES) return null

  if (isFullMoon(moon)) return invite('journey.light.invite.moon-full')
  if (isNewMoon(moon)) return invite('journey.light.invite.moon-new')

  const weathers = entries.map((entry) => entry.weather)
  if (isFirstWarm(weathers)) return invite('journey.light.invite.first-warm')
  if (isRainRun(weathers)) return invite('journey.light.invite.rain-run')
  if (isGreyStill(weathers)) return invite('journey.light.invite.grey-still')
  if (isHeat(weathers)) return invite('journey.light.invite.heat')
  if (isWindy(weathers)) return invite('journey.light.invite.wind')

  if (isMidMoon(moon)) {
    return invite(
      moon.waxing
        ? 'journey.light.invite.moon-waxing'
        : 'journey.light.invite.moon-waning',
    )
  }

  return null
}

export const selectLightReflection = (
  input: SelectLightReflectionInput,
): SelectLightReflectionResult => {
  const { now } = input
  const today = localDateString(now)
  const lastShown =
    (input.lastShown !== null && (input.lastShown.key as string) === RETIRED_RECAP_KEY) ||
    (input.carryingMoreStandsBack && input.lastShown?.key === CARRYING_MORE_KEY) ||
    (input.omitSuperlatives && input.lastShown !== null && isSuperlativeRecapKey(input.lastShown.key))
      ? null
      : input.lastShown

  if (lastShown && lastShown.localDate === today) {
    return {
      reflection: {
        category: lastShown.category,
        key: lastShown.key,
        ...(lastShown.weekdayIndex !== undefined
          ? { weekdayIndex: lastShown.weekdayIndex }
          : {}),
      },
      shouldPersist: false,
    }
  }

  const preferred: LightCategory =
    lastShown?.category === 'recap' ? 'invite' : 'recap'
  const order: readonly LightCategory[] =
    preferred === 'recap' ? ['recap', 'invite'] : ['invite', 'recap']

  for (const category of order) {
    const reflection =
      category === 'recap' ? buildRecap(input) : buildInvite(input)
    if (reflection) return { reflection, shouldPersist: true }
  }

  return { reflection: null, shouldPersist: false }
}
