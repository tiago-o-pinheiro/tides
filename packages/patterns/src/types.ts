export type PatternDirection = 'higher' | 'lower'

export type LagFrame = 'same-day' | 'day-before' | 'trend'

export type PatternTier = 'core' | 'premium' | 'astro'

export interface PatternWeather {
  temperatureC: number | null
  apparentTemperatureC: number | null
  pressureHpa: number | null
  humidityPct: number | null
  cloudCoverPct: number | null
  windSpeedMs: number | null
  uvIndexMax: number | null
  precipitationMm: number | null
  weatherCode: number | null
  isDay: boolean | null
}

export interface PatternDay {
  localDayKey: string
  intensity: number
  moodSlot: number | null
  weather: PatternWeather | null
  moonPhaseAngle: number | null
  moonIlluminationPct: number | null
  moonSign: string | null
  natalMoonContact: boolean | null
}

export interface PatternInput {
  days: PatternDay[]
  tier: 'free' | 'full'
  manifestVersion: 1
  seed: string
  // Undefined behaves as enabled — every existing caller predates the
  // zodiac/natal layer flag and still wants astro-tier manifests evaluated.
  astrologyEnabled?: boolean
}

export interface PatternHalfSplit {
  a: number
  b: number
}

export interface PatternDayEvidence {
  version: 1
  from: string
  to: string
  groups: { conditionKey: string; days: { localDayKey: string; moodSlot: number | null }[] }[]
}

export interface PatternAuditEnvelope {
  dayEvidence?: PatternDayEvidence
  schemaKind: 'pattern-audit'
  manifestVersion: number
  rho?: number
  epsilonSq?: number
  r2?: number
  p: number
  q: number
  n: number
  windowDays: number
  halfSplit: PatternHalfSplit
  coverage: number
  templateId: string
  variable: string
  direction: PatternDirection
  lagFrame: LagFrame
  requiredTier: PatternTier
}

export interface PatternVerdict {
  templateId: string
  eventKey: string
  variable: string
  direction: PatternDirection
  lagFrame: LagFrame
  moodTarget: 'intensity'
  contextJson: PatternAuditEnvelope
  priority: number
  detail?: string
}
