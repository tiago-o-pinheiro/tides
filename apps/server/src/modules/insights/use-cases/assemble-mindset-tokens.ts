import type { Prisma } from '@prisma/client'
import {
  getNatalHouseCusps,
  getTransitsInHouses,
  type NatalChart,
  type PlanetKey,
  type TransitAbsLongitudes,
} from '@tides/astro'
import {
  buildMindsetTokens,
  type MindsetSky,
  type MindsetTier,
  type MindsetTokens,
  type MindsetTimeOfDay,
} from '@tides/insights'
import type { ZodiacSign } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'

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

const PLANET_KEYS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
] as const

const PHASE_NAMES = [
  'new',
  'waxingCrescent',
  'firstQuarter',
  'waxingGibbous',
  'full',
  'waningGibbous',
  'thirdQuarter',
  'waningCrescent',
] as const
type PhaseName = (typeof PHASE_NAMES)[number]

const toZodiacSign = (raw: string | null | undefined): ZodiacSign | null => {
  if (typeof raw !== 'string') return null
  const lower = raw.toLowerCase()
  return (ZODIAC_ORDER as readonly string[]).includes(lower)
    ? (lower as ZodiacSign)
    : null
}

const toHouseNumber = (raw: number): MindsetSky['moonNatalHouse'] => {
  if (raw >= 1 && raw <= 12) return raw as NonNullable<MindsetSky['moonNatalHouse']>
  return null
}

type TransitPositions = Record<string, { sign: string; degree: number }>

const readTransitPositions = (raw: Prisma.JsonValue | null): TransitPositions | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const positionsRaw = (raw as Record<string, unknown>)['positions']
  if (!positionsRaw || typeof positionsRaw !== 'object') return null
  const out: TransitPositions = {}
  for (const [key, value] of Object.entries(positionsRaw as Record<string, unknown>)) {
    if (!value || typeof value !== 'object') continue
    const v = value as { sign?: unknown; degree?: unknown }
    if (typeof v.sign === 'string' && typeof v.degree === 'number') {
      out[key] = { sign: v.sign, degree: v.degree }
    }
  }
  return Object.keys(out).length > 0 ? out : null
}

const readPhase = (raw: Prisma.JsonValue | null): PhaseName | null => {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const phase = (raw as Record<string, unknown>)['phase']
  if (typeof phase !== 'string') return null
  return (PHASE_NAMES as readonly string[]).includes(phase) ? (phase as PhaseName) : null
}

const absLongitudeFromSign = (sign: string, degreeInSign: number): number | null => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === sign.toLowerCase())
  if (idx < 0) return null
  return idx * 30 + degreeInSign
}

const parseBirthTime = (raw: string | null): { hour: number; minute: number } | null => {
  if (raw === null) return null
  const match = /^([0-9]{1,2}):([0-9]{2})$/.exec(raw)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null
  return { hour, minute }
}

export type MindsetTokenUserContext = {
  natalChart: Prisma.JsonValue | null
  birthDate: Date | null
  birthTime: string | null
  birthPlaceLat: number | null
  birthPlaceLng: number | null
}

type MindsetTokenUserSource = Partial<MindsetTokenUserContext>

export const toMindsetUserContext = (
  user: MindsetTokenUserSource | null | undefined,
): MindsetTokenUserContext => ({
  natalChart: user?.natalChart ?? null,
  birthDate: user?.birthDate ?? null,
  birthTime: user?.birthTime ?? null,
  birthPlaceLat: user?.birthPlaceLat ?? null,
  birthPlaceLng: user?.birthPlaceLng ?? null,
})

const moonNatalHouseFor = (
  transit: TransitPositions,
  user: MindsetTokenUserContext,
): MindsetSky['moonNatalHouse'] => {
  const chart =
    user.natalChart !== null && typeof user.natalChart === 'object'
      ? (user.natalChart as unknown as NatalChart)
      : null
  if (
    !chart ||
    !chart.housesReliable ||
    user.birthDate === null ||
    typeof user.birthPlaceLat !== 'number' ||
    typeof user.birthPlaceLng !== 'number'
  ) {
    return null
  }
  const parsedTime = parseBirthTime(user.birthTime)
  if (!parsedTime) return null
  const cusps = getNatalHouseCusps({
    birthDate: user.birthDate,
    birthTime: parsedTime,
    birthLocation: { lat: user.birthPlaceLat, lng: user.birthPlaceLng },
  })
  if (!cusps) return null

  const transitAbs: Partial<Record<PlanetKey, number>> = {}
  for (const key of PLANET_KEYS) {
    const pos = transit[key]
    if (!pos) continue
    const lon = absLongitudeFromSign(pos.sign, pos.degree)
    if (typeof lon === 'number') transitAbs[key] = lon
  }

  const inHouses = getTransitsInHouses(chart, transitAbs as TransitAbsLongitudes, {
    natalHouseCusps: cusps,
  })
  const moonHouse = inHouses.find((h) => h.transitPlanet === 'moon')
  if (!moonHouse) return null
  return toHouseNumber(moonHouse.natalHouse)
}

export type AssembleMindsetTokensInput = {
  locale: SupportedLocale
  timeOfDay: MindsetTimeOfDay
  tier: MindsetTier
  mood: { descriptor: string; intensity: 1 | 2 | 3 | 4 | 5 }
  weather: string | null
  astroSnapshot: Prisma.JsonValue | null
  moonPhase: Prisma.JsonValue | null
  user: MindsetTokenUserContext
  astrologyEnabled: boolean
}

export const assembleMindsetTokens = (input: AssembleMindsetTokensInput): MindsetTokens => {
  const transit = input.astrologyEnabled ? readTransitPositions(input.astroSnapshot) : null
  const phase = readPhase(input.moonPhase)

  let sky: MindsetSky | null = null
  if (transit || phase !== null) {
    const moonSign = transit ? toZodiacSign(transit['moon']?.sign) : null
    const sunSign = transit ? toZodiacSign(transit['sun']?.sign) : null
    const moonNatalHouse =
      transit && input.tier === 'full' ? moonNatalHouseFor(transit, input.user) : null
    sky = {
      moonSign,
      sunSign,
      phase,
      moonNatalHouse,
      cuspUncertain: false,
    }
  }

  return buildMindsetTokens({
    locale: input.locale,
    timeOfDay: input.timeOfDay,
    mood: input.mood,
    sky,
    tier: input.tier,
    weather: input.weather,
  })
}
