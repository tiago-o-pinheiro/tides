import type { Models } from '@tides/models'

export type HoroscopeTransit = {
  transitPlanet: string
  natalTarget: Models.NatalTarget
  aspectType: string
  phase: string
  peaksThisWeek: boolean
  exactDate: string | null
  tightness: number
  house?: number
  themeToken: string
}

export type HoroscopeLunation = {
  kind: string
  isEclipse: boolean
  sign: string
  exactDate: string
  isHeadline: boolean
  hitsNatal?: { target: string; orb: number }
}

export type NatalStandoutAspect = {
  a: string
  b: string
  aspectType: string
  orb: number
}

export type MoonRecurrence = {
  station: 'new' | 'firstQuarter' | 'full' | 'thirdQuarter'
  stationInstant: string
  priorInstanceCount: number
  missedLunations: number
  moodSide: 'above' | 'below' | null
  eligible: { recurrence: boolean; mood: boolean }
}

export type NatalSummary = {
  tier: string
  sun: { sign: string; uncertain: boolean }
  moon: { sign: string; uncertain: boolean }
  rising: { sign: string } | null
  dominantElement: string
  dominantModality: string
  aspects: NatalStandoutAspect[]
}

export type EncodedContext = {
  templateId?: string
  eventKey?: string
  transitPlanet?: string
  planet?: string
  sign?: string
  aspectType?: string
  phase?: string
  windowStart?: string
  windowEnd?: string
  exactAt?: string
  natalTarget?: Models.NatalTarget
  patternVariable?: string
  direction?: (typeof Models.PATTERN_DIRECTIONS)[number]
  lagFrame?: (typeof Models.PATTERN_LAG_FRAMES)[number]
  manifestVersion?: number
  dayEvidence?: Models.PatternDayEvidence
  separation?: number
  isEclipse?: boolean
  exactInDays?: number
  avgIntensity?: number
  avgValence?: number
  weekStart?: string
  weekEnd?: string
  entryCount?: number
  tier?: (typeof Models.ECO_COPY_TIERS)[number]
  sunSeason?: { sign: string }
  transits?: HoroscopeTransit[]
  lunation?: HoroscopeLunation
  mercuryStation?: { phase: string }
  natalSummary?: NatalSummary
  moonRecurrence?: MoonRecurrence
}
