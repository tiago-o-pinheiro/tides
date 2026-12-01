import type {
  AspectPhase,
  AspectType,
  NatalChart,
  PlanetKey,
  Tier,
  TransitAbsLongitudes,
  TransitSnapshot,
} from '@tides/astro'
import type { Lang, LunarDeixis, RetrogradeStation, WindowPhase } from '../types'

export type ResolverTier = 'free' | 'full'

export type LunationEvent = {
  event: 'new-moon' | 'full-moon'
  dateUTC: string
  absLongitude: number
  isEclipse: boolean
  deixis?: LunarDeixis
}

export type RecentSurface = {
  eventKey: string
  templateId: string
  phase: string | null
  at: Date
}

export type SelectorInput = {
  chart: NatalChart | null
  sky: TransitSnapshot
  transitAbsLongitudes: TransitAbsLongitudes
  nextDayTransits?: TransitAbsLongitudes
  natalHouseCusps?: number[]
  skyLat?: number | null
  skyLng?: number | null
  lang: Lang
  tier: ResolverTier
  now: Date
  civilDayKey: string
  lunation?: LunationEvent | null
  mercuryStation?: RetrogradeStation | null
  mercuryCycleAnchor?: Date | null
  recentSurfaces?: RecentSurface[]
}

export type ActiveInsight = {
  templateId: string
  phase: string | null
  eventKey: string
  cadenceKey: string
  copy: { title: string; body: string }
  contextJson: unknown
  priority: number
  tier: ResolverTier
}

export type {
  AspectPhase,
  AspectType,
  Lang,
  NatalChart,
  PlanetKey,
  RetrogradeStation,
  Tier,
  TransitSnapshot,
  WindowPhase,
}
