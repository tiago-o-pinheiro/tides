import type { AspectType, MercuryStation, PlanetKey } from '@tides/astro'

export type ZodiacSign =
  | 'Aries'
  | 'Taurus'
  | 'Gemini'
  | 'Cancer'
  | 'Leo'
  | 'Virgo'
  | 'Libra'
  | 'Scorpio'
  | 'Sagittarius'
  | 'Capricorn'
  | 'Aquarius'
  | 'Pisces'

export type HouseNumber =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12

export type AngleKey = 'asc' | 'mc' | 'dsc' | 'ic'

export type HoroscopeNatalTarget =
  | { kind: 'planet'; key: PlanetKey }
  | { kind: 'angle'; key: AngleKey }

export type HoroscopeTransit = {
  transitPlanet: PlanetKey
  natalTarget: HoroscopeNatalTarget
  aspectType: AspectType
  phase: 'applying' | 'separating'
  peaksThisWeek: boolean
  exactDate: string | null
  tightness: number
  house?: HouseNumber
  themeToken: string
}

export type HoroscopeLunation = {
  kind: 'new' | 'full'
  isEclipse: boolean
  sign: ZodiacSign
  exactDate: string
  isHeadline: boolean
  hitsNatal?: {
    target: PlanetKey | AngleKey
    orb: number
  }
}

export type WeeklyHoroscopeDigest = {
  tier: 'full' | 'half' | 'minimal'
  weekStart: string
  weekEnd: string
  sunSeason: { sign: ZodiacSign }
  transits: HoroscopeTransit[]
  lunation: HoroscopeLunation | null
  mercuryStation: { phase: MercuryStation } | null
  cuspUncertainBodies: PlanetKey[]
}
