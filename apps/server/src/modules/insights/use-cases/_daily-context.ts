import { findPrevious, newestWithin, unanimousSide } from '@tides/awareness-engine'
import type { MindsetTimeOfDay } from '@tides/insights'
import type {
  MomentForPrompt,
  PatternForPrompt,
  SinceLastForPrompt,
  SkyForPrompt,
} from '../../../services/ai/build-prompt'
import { wmoCategory, type SkyConditionCategory } from '../../../services/ai/wmo-to-words'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { dateTimePartsInZone } from './insight-date-math'
import { isoDate, mindsetTimeOfDayFromZone, type MoodEntryRow } from './_mindset-prompt'

const DAY_MS = 86_400_000
const MINUTE_MS = 60_000
const MINUTES_PER_DAY = 1440

export const SINCE_LAST_WINDOW_DAYS = 30
export const SINCE_LAST_MIN_TEMP_DELTA_C = 4
export const SUNSET_DRIFT_MIN_MINUTES = 10
export const SUNSET_DRIFT_MIN_AGE_DAYS = 10
export const PRESSURE_DELTA_MAX_GAP_DAYS = 2
export const PATTERN_WINDOW_DAYS = 60
export const PATTERN_KEYWORD_MIN_COUNT = 3
export const PATTERN_KEYWORD_MIN_LENGTH = 3
export const PATTERN_TREND_ENTRIES = 3

export type DailyHistorySnapshot = {
  temperatureC: number | null
  weatherCode: number | null
  pressureHpa: number | null
  sunsetAt: Date | null
  isReplayFetched: boolean | null
}

export type DailyHistoryRow = {
  capturedAt: Date
  localDayKey: string | null
  descriptor: string
  moodSlot: number | null
  intensity: number
  reflection: string
  weatherSnapshot: DailyHistorySnapshot | null
  memoryFact: { keywords: unknown } | null
}

export type DailyCurrentSnapshot = DailyHistorySnapshot & {
  apparentTemperatureC: number | null
  windSpeedMs: number | null
  sunriseAt: Date | null
}

export type DailyCurrentEntry = {
  capturedAt: Date
  localDayKey: string | null
  descriptor: string
  moodSlot: number | null
  intensity: number
  reflection: string
  weatherSnapshot: DailyCurrentSnapshot | null
}

export const currentEntryFrom = (row: MoodEntryRow): DailyCurrentEntry => ({
  capturedAt: row.capturedAt,
  localDayKey: row.localDayKey ?? null,
  descriptor: row.descriptor,
  moodSlot: row.moodSlot,
  intensity: row.intensity,
  reflection: row.reflection,
  weatherSnapshot: row.weatherSnapshot
    ? {
        temperatureC: row.weatherSnapshot.temperatureC,
        weatherCode: row.weatherSnapshot.weatherCode,
        pressureHpa: row.weatherSnapshot.pressureHpa ?? null,
        sunsetAt: row.weatherSnapshot.sunsetAt ?? null,
        sunriseAt: row.weatherSnapshot.sunriseAt ?? null,
        apparentTemperatureC: row.weatherSnapshot.apparentTemperatureC ?? null,
        windSpeedMs: row.weatherSnapshot.windSpeedMs ?? null,
        isReplayFetched: row.weatherSnapshot.isReplayFetched ?? null,
      }
    : null,
})

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const zoneParts = (
  instant: Date,
  zone: string | undefined,
): ReturnType<typeof dateTimePartsInZone> | null => {
  if (!zone) return null
  try {
    return dateTimePartsInZone(instant, zone)
  } catch {
    return null
  }
}

const weekdayInZone = (instant: Date, zone: string): string | null => {
  try {
    return new Intl.DateTimeFormat('en-US', { timeZone: zone, weekday: 'long' }).format(instant)
  } catch {
    return null
  }
}

const weekdayFromDayKey = (localDayKey: string | null): string | null => {
  if (!localDayKey) return null
  const day = new Date(`${localDayKey}T00:00:00.000Z`)
  return Number.isNaN(day.getTime()) ? null : (WEEKDAYS[day.getUTCDay()] ?? null)
}

const minutesBetween = (later: Date, earlier: Date | null): number | null =>
  earlier === null ? null : Math.round((later.getTime() - earlier.getTime()) / MINUTE_MS)

export const momentFor = (input: {
  capturedAt: Date
  localDayKey: string | null
  partOfDay: MindsetTimeOfDay
  clientTimeZone?: string | undefined
  sunriseAt: Date | null
  sunsetAt: Date | null
}): MomentForPrompt => {
  const parts = zoneParts(input.capturedAt, input.clientTimeZone)
  const weekday =
    parts && input.clientTimeZone
      ? weekdayInZone(input.capturedAt, input.clientTimeZone)
      : weekdayFromDayKey(input.localDayKey)
  const localTime = parts
    ? `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}`
    : null
  return {
    weekday,
    partOfDay: input.partOfDay,
    localTime,
    minutesFromSunrise: minutesBetween(input.capturedAt, input.sunriseAt),
    minutesFromSunset: minutesBetween(input.capturedAt, input.sunsetAt),
  }
}

export const isTrustedSnapshot = <T extends { isReplayFetched: boolean | null }>(
  snapshot: T | null,
): snapshot is T => snapshot !== null && snapshot.isReplayFetched !== true

const daysBetween = (later: Date, earlier: Date): number =>
  (later.getTime() - earlier.getTime()) / DAY_MS

const daysAgoOf = (later: Date, earlier: Date): number =>
  Math.max(1, Math.round(daysBetween(later, earlier)))

const previousTrusted = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
  maxAgeDays: number,
): (DailyHistoryRow & { weatherSnapshot: DailyHistorySnapshot }) | null => {
  const row = findPrevious(rows, {
    ageOf: (candidate) => daysBetween(current.capturedAt, candidate.capturedAt),
    minAge: 0,
    maxAge: maxAgeDays,
    accept: (candidate) => isTrustedSnapshot(candidate.weatherSnapshot),
  })
  if (row === null || !isTrustedSnapshot(row.weatherSnapshot)) return null
  return { ...row, weatherSnapshot: row.weatherSnapshot }
}

export const skyExtrasFor = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
): SkyForPrompt | null => {
  const snapshot = current.weatherSnapshot
  if (!isTrustedSnapshot(snapshot)) return null
  const previous = previousTrusted(current, rows, PRESSURE_DELTA_MAX_GAP_DAYS)
  const pressureDeltaHpa =
    snapshot.pressureHpa !== null && previous !== null && previous.weatherSnapshot.pressureHpa !== null
      ? snapshot.pressureHpa - previous.weatherSnapshot.pressureHpa
      : null
  return {
    apparentTemperatureC: snapshot.apparentTemperatureC,
    windSpeedMs: snapshot.windSpeedMs,
    pressureDeltaHpa,
  }
}

const minuteOfDayUtc = (instant: Date): number =>
  instant.getUTCHours() * 60 + instant.getUTCMinutes()

const clockDrift = (later: Date, earlier: Date): number => {
  const raw = minuteOfDayUtc(later) - minuteOfDayUtc(earlier)
  if (raw >= MINUTES_PER_DAY / 2) return raw - MINUTES_PER_DAY
  if (raw < -MINUTES_PER_DAY / 2) return raw + MINUTES_PER_DAY
  return raw
}

const sunsetReference = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
): (DailyHistoryRow & { weatherSnapshot: DailyHistorySnapshot & { sunsetAt: Date } }) | null => {
  const row = findPrevious(rows, {
    ageOf: (candidate) => daysBetween(current.capturedAt, candidate.capturedAt),
    minAge: SUNSET_DRIFT_MIN_AGE_DAYS,
    maxAge: SINCE_LAST_WINDOW_DAYS,
    accept: (candidate) =>
      isTrustedSnapshot(candidate.weatherSnapshot) && candidate.weatherSnapshot.sunsetAt !== null,
  })
  if (row === null || !isTrustedSnapshot(row.weatherSnapshot) || row.weatherSnapshot.sunsetAt === null) {
    return null
  }
  return { ...row, weatherSnapshot: { ...row.weatherSnapshot, sunsetAt: row.weatherSnapshot.sunsetAt } }
}

export const computeSinceLast = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
): SinceLastForPrompt | null => {
  const snapshot = current.weatherSnapshot
  if (!isTrustedSnapshot(snapshot)) return null
  const previous = previousTrusted(current, rows, SINCE_LAST_WINDOW_DAYS)
  if (previous === null) return null

  const temperatureDeltaC =
    snapshot.temperatureC !== null && previous.weatherSnapshot.temperatureC !== null
      ? snapshot.temperatureC - previous.weatherSnapshot.temperatureC
      : null
  const from = wmoCategory(previous.weatherSnapshot.weatherCode)
  const to = wmoCategory(snapshot.weatherCode)

  const reference = sunsetReference(current, rows)
  const drift =
    reference !== null && snapshot.sunsetAt !== null
      ? clockDrift(snapshot.sunsetAt, reference.weatherSnapshot.sunsetAt)
      : null

  const sinceLast: SinceLastForPrompt = {
    daysAgo: daysAgoOf(current.capturedAt, previous.capturedAt),
    temperatureDeltaC:
      temperatureDeltaC !== null && Math.abs(temperatureDeltaC) >= SINCE_LAST_MIN_TEMP_DELTA_C
        ? temperatureDeltaC
        : null,
    conditionChange: from !== null && to !== null && from !== to ? { from, to } : null,
    sunsetDrift:
      drift !== null && reference !== null && Math.abs(drift) >= SUNSET_DRIFT_MIN_MINUTES
        ? { minutes: drift, daysAgo: daysAgoOf(current.capturedAt, reference.capturedAt) }
        : null,
  }

  const hasClause =
    sinceLast.temperatureDeltaC !== null ||
    sinceLast.conditionChange !== null ||
    sinceLast.sunsetDrift !== null
  return hasClause ? sinceLast : null
}

const normalizeWord = (word: string): string => word.trim().toLowerCase()

const SHARED_CONDITIONS: ReadonlySet<SkyConditionCategory> = new Set(['rain', 'snow'])

const sameWordClause = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
  options: { clientTimeZone?: string | undefined; partOfDay: MindsetTimeOfDay },
): PatternForPrompt['sameWord'] => {
  const word = normalizeWord(current.descriptor)
  if (word.length === 0) return null
  const match = findPrevious(rows, {
    ageOf: (row) => daysBetween(current.capturedAt, row.capturedAt),
    minAge: 0,
    maxAge: PATTERN_WINDOW_DAYS,
    accept: (row) => normalizeWord(row.descriptor) === word,
  })
  if (!match) return null

  const matchPartOfDay = options.clientTimeZone
    ? mindsetTimeOfDayFromZone(match.capturedAt, options.clientTimeZone)
    : null
  const alsoPartOfDay = matchPartOfDay === options.partOfDay ? matchPartOfDay : null

  const currentCategory = isTrustedSnapshot(current.weatherSnapshot)
    ? wmoCategory(current.weatherSnapshot.weatherCode)
    : null
  const matchCategory = isTrustedSnapshot(match.weatherSnapshot)
    ? wmoCategory(match.weatherSnapshot.weatherCode)
    : null
  const alsoCondition =
    currentCategory !== null && currentCategory === matchCategory && SHARED_CONDITIONS.has(currentCategory)
      ? currentCategory
      : null

  return { daysAgo: daysAgoOf(current.capturedAt, match.capturedAt), alsoPartOfDay, alsoCondition }
}

const intensityTrend = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
): PatternForPrompt['intensityTrend'] => {
  if (!hasMood(current)) return null
  const recent = newestWithin(rows.filter(hasMood), {
    ageOf: (row) => daysBetween(current.capturedAt, row.capturedAt),
    minAge: 0,
    limit: PATTERN_TREND_ENTRIES,
  })
  if (recent.length < PATTERN_TREND_ENTRIES) return null
  const side = unanimousSide(
    recent.map((row) => row.intensity),
    current.intensity,
  )
  if (side === 'above') return 'more'
  if (side === 'below') return 'less'
  return null
}

const readKeywords = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .map(normalizeWord)
        .filter((keyword) => keyword.length >= PATTERN_KEYWORD_MIN_LENGTH)
    : []

const monthKeyOf = (capturedAt: Date, localDayKey: string | null): string =>
  (localDayKey ?? isoDate(capturedAt)).slice(0, 7)

const monthKeyword = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
): PatternForPrompt['monthKeyword'] => {
  const month = monthKeyOf(current.capturedAt, current.localDayKey)
  const currentText = current.reflection.toLowerCase()
  const counts = new Map<string, number>()

  for (const row of rows) {
    if (monthKeyOf(row.capturedAt, row.localDayKey) !== month) continue
    if (daysBetween(current.capturedAt, row.capturedAt) < 0) continue
    const text = row.reflection.toLowerCase()
    for (const keyword of new Set(readKeywords(row.memoryFact?.keywords))) {
      if (!text.includes(keyword)) continue
      counts.set(keyword, (counts.get(keyword) ?? 0) + 1)
    }
  }

  let best: { keyword: string; ordinal: number } | null = null
  for (const [keyword, priorCount] of counts) {
    if (!currentText.includes(keyword)) continue
    const ordinal = priorCount + 1
    if (ordinal < PATTERN_KEYWORD_MIN_COUNT) continue
    if (
      best === null ||
      ordinal > best.ordinal ||
      (ordinal === best.ordinal && keyword.localeCompare(best.keyword) < 0)
    ) {
      best = { keyword, ordinal }
    }
  }
  return best
}

export const computePattern = (
  current: DailyCurrentEntry,
  rows: readonly DailyHistoryRow[],
  options: { clientTimeZone?: string | undefined; partOfDay: MindsetTimeOfDay },
): PatternForPrompt | null => {
  const windowed = rows.filter(
    (row) =>
      daysBetween(current.capturedAt, row.capturedAt) >= 0 &&
      daysBetween(current.capturedAt, row.capturedAt) <= PATTERN_WINDOW_DAYS,
  )
  const pattern: PatternForPrompt = {
    sameWord: sameWordClause(current, windowed, options),
    intensityTrend: intensityTrend(current, windowed),
    monthKeyword: monthKeyword(current, windowed),
  }
  const hasClause =
    pattern.sameWord !== null || pattern.intensityTrend !== null || pattern.monthKeyword !== null
  return hasClause ? pattern : null
}
