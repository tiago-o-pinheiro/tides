import type {
  Prisma,
  MoodEntry as PrismaMoodEntry,
  WeatherSnapshot as PrismaWeatherSnapshot,
} from '@prisma/client'
import type { PatternDay, PatternInput, PatternWeather } from '@tides/patterns'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { MoodEntryInclude, MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { hasMood } from '../../mood-entry/use-cases/_has-mood'
import { effectiveIsPremium, PREMIUM_SELECT } from '../../../services/tides-plus/effective-premium'
import { resolveResolverTier } from './compute-current-insights.use-case'
import { isWeatherPromptTrusted } from './_mindset-prompt'

export const PATTERN_WINDOW_DAYS = 180
const WINDOW_MS = PATTERN_WINDOW_DAYS * 24 * 60 * 60 * 1000
const NATAL_MOON_ORB_DEGREES = 8
const SYNODIC_MONTH_DAYS = 29.530589
const TWO_PI = Math.PI * 2

const ZODIAC_ORDER = [
  'aries',
  'taurus',
  'gemini',
  'cancer',
  'leo',
  'virgo',
  'libra',
  'scorpio',
  'sagittarius',
  'capricorn',
  'aquarius',
  'pisces',
] as const

const WANING_PHASE_NAMES = ['waningGibbous', 'thirdQuarter', 'waningCrescent'] as const
const WAXING_PHASE_NAMES = ['new', 'waxingCrescent', 'firstQuarter', 'waxingGibbous', 'full'] as const

type MoodEntryRow = PrismaMoodEntry & { weatherSnapshot?: PrismaWeatherSnapshot | null }

const finiteNumber = (v: number | null): number | null =>
  typeof v === 'number' && Number.isFinite(v) ? v : null

const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)

const normalizeAngle = (a: number): number => ((a % TWO_PI) + TWO_PI) % TWO_PI

const angularSeparation = (a: number, b: number): number => {
  const d = (((a - b) % 360) + 360) % 360
  return Math.min(d, 360 - d)
}

const readAbsLongitude = (sign: unknown, degreeInSign: unknown): number | null => {
  if (typeof sign !== 'string') return null
  if (typeof degreeInSign !== 'number' || !Number.isFinite(degreeInSign)) return null
  const idx = (ZODIAC_ORDER as readonly string[]).indexOf(sign.toLowerCase())
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

const mapWeather = (ws: PrismaWeatherSnapshot): PatternWeather | null => {
  const temperatureC = finiteNumber(ws.temperatureC)
  const apparentTemperatureC = finiteNumber(ws.apparentTemperatureC)
  const pressureHpa = finiteNumber(ws.pressureHpa)
  const humidityPct = finiteNumber(ws.humidityPct)
  const cloudCoverPct = finiteNumber(ws.cloudCoverPct)
  const windSpeedMs = finiteNumber(ws.windSpeedMs)
  const uvIndexMax = finiteNumber(ws.uvIndexMax)
  if (
    temperatureC === null ||
    apparentTemperatureC === null ||
    pressureHpa === null ||
    humidityPct === null ||
    cloudCoverPct === null ||
    windSpeedMs === null ||
    uvIndexMax === null
  ) {
    return null
  }
  return {
    temperatureC,
    apparentTemperatureC,
    pressureHpa,
    humidityPct,
    cloudCoverPct,
    windSpeedMs,
    uvIndexMax,
    precipitationMm: finiteNumber(ws.precipitationMm),
    weatherCode: finiteNumber(ws.weatherCode),
    isDay: typeof ws.isDay === 'boolean' ? ws.isDay : null,
  }
}

const weatherForDay = (weatherSnapshot: MoodEntryRow['weatherSnapshot']): PatternWeather | null => {
  const ws = weatherSnapshot ?? null
  if (!ws) return null
  if (!isWeatherPromptTrusted(ws)) return null
  return mapWeather(ws)
}

// Side (waxing vs. waning) resolution order: the producer's own `waxing`
// boolean first (it's the ground truth), then `age`, then the phase name —
// and only the phase names that actually imply a side. A row with none of
// these is genuinely ambiguous: reflecting the illumination arc the wrong
// way folds waning days onto the waxing half of the circle, so ambiguity
// must return null (day excluded) rather than guess.
const phaseIsWaning = (waxing: boolean | null, age: number | null, phase: string | null): boolean | null => {
  if (waxing !== null) return !waxing
  if (age !== null) return age > SYNODIC_MONTH_DAYS / 2
  if (phase !== null) {
    if ((WANING_PHASE_NAMES as readonly string[]).includes(phase)) return true
    if ((WAXING_PHASE_NAMES as readonly string[]).includes(phase)) return false
  }
  return null
}

const angleFromDaySincePhase = (
  illumination: number | null,
  waxing: boolean | null,
  age: number | null,
  phase: string | null,
): number | null => {
  if (illumination !== null) {
    const waning = phaseIsWaning(waxing, age, phase)
    if (waning === null) return null
    const arcFromNew = Math.acos(1 - 2 * clamp01(illumination))
    return normalizeAngle(waning ? TWO_PI - arcFromNew : arcFromNew)
  }
  if (age !== null) return normalizeAngle((age / SYNODIC_MONTH_DAYS) * TWO_PI)
  return null
}

const readMoonPhase = (raw: Prisma.JsonValue | null): { angle: number | null; illuminationPct: number | null } => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { angle: null, illuminationPct: null }
  const obj = raw as Record<string, unknown>
  const illumination =
    typeof obj.illumination === 'number' && Number.isFinite(obj.illumination) ? obj.illumination : null
  const waxing = typeof obj.waxing === 'boolean' ? obj.waxing : null
  const age = typeof obj.age === 'number' && Number.isFinite(obj.age) ? obj.age : null
  const phase = typeof obj.phase === 'string' ? obj.phase : null
  return {
    angle: angleFromDaySincePhase(illumination, waxing, age, phase),
    illuminationPct: illumination !== null ? clamp01(illumination) * 100 : null,
  }
}

const natalChartObject = (raw: Prisma.JsonValue | null): Record<string, unknown> | null =>
  raw !== null && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : null

// Natal-moon contact makes the tightest natal-degree claim in the product
// (conjunction-only, orb 8), so it is only emitted from a complete full chart.
// Historical incomplete charts and ephemeris placeholders fail closed here.
const natalMoonLongitude = (chart: Record<string, unknown> | null): number | null => {
  if (!chart) return null
  if (chart.tier !== 'full') return null
  if (chart.chartIntegrity === 'partial') return null
  const positions = chart.positions
  if (!positions || typeof positions !== 'object' || Array.isArray(positions)) return null
  const moon = (positions as Record<string, unknown>).moon
  if (!moon || typeof moon !== 'object') return null
  const m = moon as { sign?: unknown; degreeInSign?: unknown; uncertain?: unknown }
  if (m.uncertain === true) return null
  return readAbsLongitude(m.sign, m.degreeInSign)
}

const transitMoonLongitude = (astro: Prisma.JsonValue | null): number | null => {
  if (!astro || typeof astro !== 'object' || Array.isArray(astro)) return null
  const positions = (astro as Record<string, unknown>).positions
  if (!positions || typeof positions !== 'object' || Array.isArray(positions)) return null
  const moon = (positions as Record<string, unknown>).moon
  if (!moon || typeof moon !== 'object') return null
  const m = moon as { sign?: unknown; degree?: unknown }
  return readAbsLongitude(m.sign, m.degree)
}

const natalMoonContactFor = (astro: Prisma.JsonValue | null, natalMoonLon: number | null): boolean | null => {
  if (natalMoonLon === null) return null
  const transitLon = transitMoonLongitude(astro)
  if (transitLon === null) return null
  return angularSeparation(transitLon, natalMoonLon) <= NATAL_MOON_ORB_DEGREES
}

export type AssemblePatternInputOptions = {
  windowKey: string
  now?: Date
}

export const assemblePatternInput = async (
  userId: string,
  opts: AssemblePatternInputOptions,
): Promise<PatternInput> => {
  const now = opts.now ?? new Date()
  const since = new Date(now.getTime() - WINDOW_MS)

  const [user, rowsRaw] = await Promise.all([
    new UserRepository().getUnique({
      where: { id: userId },
      select: {
        natalChart: true,
        astrologyEnabled: true,
        birthDate: true,
        birthTime: true,
        birthPlace: true,
        birthPlaceLat: true,
        birthPlaceLng: true,
        ...PREMIUM_SELECT,
      },
    }),
    new MoodEntryRepository().getMany({
      where: { userId, capturedAt: { gte: since }, localDayKey: { not: null } },
      orderBy: { localDayKey: 'asc' },
      include: MoodEntryInclude,
    }),
  ])

  const rows = rowsRaw as unknown as MoodEntryRow[]
  const natalMoonLon = natalMoonLongitude(natalChartObject(user?.natalChart ?? null))

  const byDay = new Map<string, PatternDay>()
  for (const row of rows) {
    if (row.localDayKey === null) continue
    if (!hasMood(row)) continue
    const { angle, illuminationPct } = readMoonPhase(row.moonPhase)
    byDay.set(row.localDayKey, {
      localDayKey: row.localDayKey,
      intensity: row.intensity,
      moodSlot: row.moodSlot ?? null,
      weather: weatherForDay(row.weatherSnapshot),
      moonPhaseAngle: angle,
      moonIlluminationPct: illuminationPct,
      moonSign: row.moonSign ?? null,
      natalMoonContact: natalMoonContactFor(row.astroSnapshot, natalMoonLon),
    })
  }

  return {
    days: [...byDay.values()],
    tier: resolveResolverTier(user ? effectiveIsPremium(user) : false),
    manifestVersion: 1,
    seed: `${userId}:${opts.windowKey}`,
    astrologyEnabled: user ? effectiveAstrologyEnabled(user) : false,
  }
}

export const countRecentEntries = async (userId: string, now: Date = new Date()): Promise<number> => {
  const since = new Date(now.getTime() - WINDOW_MS)
  return new MoodEntryRepository().count({
    where: { userId, capturedAt: { gte: since }, localDayKey: { not: null } },
  })
}
