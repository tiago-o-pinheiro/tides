import { Origin, Horoscope } from 'circular-natal-horoscope-js'
import type {
  NatalAngles,
  NatalChart,
  NatalMoonPhase,
  NatalPosition,
  PlanetKey,
} from './types'
import { moonPhaseFromLongitudes } from './moon-phase'
import { areHouseCuspsMonotonic } from './are-house-cusps-monotonic'
import { hasCompleteBirthData, parseBirthTime, type BirthDataInput } from './birth-data'

const ALL_PLANET_KEYS: readonly PlanetKey[] = [
  'sun',
  'moon',
  'mercury',
  'venus',
  'mars',
  'jupiter',
  'saturn',
  'uranus',
  'neptune',
  'pluto',
] as const

const isFiniteNum = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v)

const isNonEmptyString = (v: unknown): v is string =>
  typeof v === 'string' && v.length > 0

type LibBody = {
  Sign?: { label?: string }
  ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
  isRetrograde?: unknown
}

type LibAngle = {
  Sign?: { label?: string }
  ChartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
}

type LibHouse = {
  id?: number
  ChartPosition?: {
    StartPosition?: { Ecliptic?: { DecimalDegrees?: number } }
  }
}

export type GetNatalChartInput = {
  birthDate: Date
  birthTime?: { hour: number; minute: number }
  birthLocation: { lat: number; lng: number }
  birthLocationIsFallback?: boolean
}

export const getNatalChartFromBirthData = (
  input: BirthDataInput,
): NatalChart | null => {
  if (!hasCompleteBirthData(input)) return null
  const birthTime = parseBirthTime(input.birthTime)
  const birthDate =
    input.birthDate instanceof Date
      ? input.birthDate
      : new Date(`${input.birthDate as string}T00:00:00.000Z`)
  if (
    birthTime === null ||
    typeof input.birthPlaceLat !== 'number' ||
    typeof input.birthPlaceLng !== 'number'
  ) {
    return null
  }
  try {
    return getNatalChart({
      birthDate,
      birthTime,
      birthLocation: { lat: input.birthPlaceLat, lng: input.birthPlaceLng },
    })
  } catch {
    return null
  }
}

const degreeInSign = (eclipticDeg: number): number => {
  return ((eclipticDeg % 30) + 30) % 30
}

const readBody = (
  bodies: Record<string, unknown>,
  key: PlanetKey,
): { sign: string; degreeInSign: number; eclipticDeg: number; retrograde?: boolean } | null => {
  const raw = bodies[key]
  if (!raw || typeof raw !== 'object') return null
  const body = raw as LibBody
  const sign = body.Sign?.label
  const eclipticDeg = body.ChartPosition?.Ecliptic?.DecimalDegrees
  if (!isNonEmptyString(sign)) return null
  if (!isFiniteNum(eclipticDeg)) return null
  return {
    sign, degreeInSign: degreeInSign(eclipticDeg), eclipticDeg,
    ...(typeof body.isRetrograde === 'boolean' ? { retrograde: body.isRetrograde } : {}),
  }
}

const readAngle = (
  raw: unknown,
): { sign: string; degreeInSign: number } | null => {
  if (!raw || typeof raw !== 'object') return null
  const a = raw as LibAngle
  const sign = a.Sign?.label
  const eclipticDeg = a.ChartPosition?.Ecliptic?.DecimalDegrees
  if (!isNonEmptyString(sign)) return null
  if (!isFiniteNum(eclipticDeg)) return null
  return { sign, degreeInSign: degreeInSign(eclipticDeg) }
}

const houseForLongitude = (
  longitude: number,
  cuspStarts: number[],
): number | null => {
  if (cuspStarts.length !== 12) return null
  const lon = ((longitude % 360) + 360) % 360
  for (let i = 0; i < 12; i++) {
    const start = cuspStarts[i]
    const end = cuspStarts[(i + 1) % 12]
    if (start === undefined || end === undefined) return null
    const inHouse =
      end > start
        ? lon >= start && lon < end
        : lon >= start || lon < end
    if (inHouse) return i + 1
  }
  return null
}

const buildOrigin = (input: GetNatalChartInput) => {
  const { birthDate, birthTime, birthLocation } = input
  if (!birthTime) throw new Error('A real birth time is required for a natal chart.')
  return new Origin({
    year: birthDate.getUTCFullYear(),
    month: birthDate.getUTCMonth(),
    date: birthDate.getUTCDate(),
    hour: birthTime.hour,
    minute: birthTime.minute,
    latitude: birthLocation.lat,
    longitude: birthLocation.lng,
  })
}

export const getNatalChart = (input: GetNatalChartInput): NatalChart => {
  if (
    input.birthTime === undefined ||
    input.birthLocationIsFallback === true ||
    Number.isNaN(input.birthDate.getTime()) ||
    !Number.isInteger(input.birthTime.hour) ||
    input.birthTime.hour < 0 ||
    input.birthTime.hour > 23 ||
    !Number.isInteger(input.birthTime.minute) ||
    input.birthTime.minute < 0 ||
    input.birthTime.minute > 59 ||
    !Number.isFinite(input.birthLocation.lat) ||
    input.birthLocation.lat < -90 ||
    input.birthLocation.lat > 90 ||
    !Number.isFinite(input.birthLocation.lng) ||
    input.birthLocation.lng < -180 ||
    input.birthLocation.lng > 180
  ) {
    throw new Error('Complete and valid birth data is required for a natal chart.')
  }

  let horoscope: Horoscope
  try {
    horoscope = new Horoscope({
      origin: buildOrigin(input),
      houseSystem: 'placidus',
      zodiac: 'tropical',
      aspectPoints: [],
      aspectWithPoints: [],
      aspectTypes: [],
    })
  } catch {
    throw new Error('The natal ephemeris could not produce a complete chart.')
  }

  const horoAny = horoscope as {
    CelestialBodies?: unknown
    Houses?: unknown
    Ascendant?: unknown
    Midheaven?: unknown
  }

  const bodiesAny = horoAny.CelestialBodies
  if (!bodiesAny || typeof bodiesAny !== 'object') {
    throw new Error('The natal ephemeris returned no celestial bodies.')
  }
  const bodies = bodiesAny as Record<string, unknown>

  const housesRaw = horoAny.Houses
  const cuspStarts: number[] = []
  if (Array.isArray(housesRaw) && housesRaw.length === 12) {
    for (const h of housesRaw) {
      const start = (h as LibHouse)?.ChartPosition?.StartPosition?.Ecliptic
        ?.DecimalDegrees
      if (!isFiniteNum(start)) {
        cuspStarts.length = 0
        break
      }
      cuspStarts.push(((start % 360) + 360) % 360)
    }
  }
  if (!areHouseCuspsMonotonic(cuspStarts)) {
    throw new Error('Placidus houses could not be resolved reliably.')
  }

  const positions = {} as Record<PlanetKey, NatalPosition>
  let sunLon: number | null = null
  let moonLon: number | null = null
  for (const key of ALL_PLANET_KEYS) {
    const read = readBody(bodies, key)
    if (!read) throw new Error(`The natal ephemeris did not resolve ${key}.`)
    if (key === 'sun') sunLon = read.eclipticDeg
    if (key === 'moon') moonLon = read.eclipticDeg
    const house = houseForLongitude(read.eclipticDeg, cuspStarts)
    if (house === null) throw new Error(`A Placidus house could not be assigned to ${key}.`)
    positions[key] = {
      sign: read.sign,
      degreeInSign: read.degreeInSign,
      house,
      uncertain: false,
      ...(read.retrograde !== undefined ? { retrograde: read.retrograde } : {}),
    }
  }

  const ascRead = readAngle(horoAny.Ascendant)
  const mcRead = readAngle(horoAny.Midheaven)
  if (!ascRead || !mcRead) throw new Error('Natal angles could not be resolved.')
  const angles: NatalAngles = {
    asc: ascRead,
    mc: mcRead,
    dsc: oppositeAngle(ascRead),
    ic: oppositeAngle(mcRead),
  }

  if (sunLon === null || moonLon === null) {
    throw new Error('The natal Sun and Moon could not be resolved.')
  }
  const moonPhase: NatalMoonPhase = moonPhaseFromLongitudes(sunLon, moonLon)

  return {
    positions,
    angles,
    moonPhase,
    houseCusps: cuspStarts,
    housesReliable: true,
    tier: 'full',
    cuspUncertainBodies: [],
    chartIntegrity: 'ok',
  }
}

const ZODIAC_ORDER = [
  'Aries',
  'Taurus',
  'Gemini',
  'Cancer',
  'Leo',
  'Virgo',
  'Libra',
  'Scorpio',
  'Sagittarius',
  'Capricorn',
  'Aquarius',
  'Pisces',
] as const

const oppositeAngle = (a: {
  sign: string
  degreeInSign: number
}): { sign: string; degreeInSign: number } => {
  const idx = ZODIAC_ORDER.findIndex((s) => s === a.sign)
  if (idx < 0) return a
  const oppIdx = (idx + 6) % 12
  return {
    sign: ZODIAC_ORDER[oppIdx] ?? a.sign,
    degreeInSign: a.degreeInSign,
  }
}
