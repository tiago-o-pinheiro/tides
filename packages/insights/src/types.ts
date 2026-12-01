import type { AspectPhase, AspectType, PlanetKey, Tier } from '@tides/astro'

export type { AspectPhase, AspectType, PlanetKey, Tier }

export type Lang = 'en' | 'es' | 'pt-br'

export type ZodiacSign =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces'

export type HouseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

export type WindowClass =
  | 'seasonal'
  | 'cycle'
  | 'aspect'
  | 'lunar'
  | 'retrograde'

export type InsightType =
  | 'seasonal-sun-sign'
  | 'inner-planet-in-sign'
  | 'transit-aspect-to-natal'
  | 'lunar-event-on-natal'
  | 'current-moon-mood'
  | 'mercury-retrograde'

export type CatalogAspect = AspectType

export type NatalTarget = PlanetKey | 'asc' | 'mc'

export type InnerPlanet = 'mercury' | 'venus' | 'mars'

export type LunarEvent = 'new-moon' | 'full-moon'

export type RetrogradeStation =
  | 'pre-shadow'
  | 'stationing-rx'
  | 'mid-rx'
  | 'stationing-direct'
  | 'post-shadow'

export type WindowPhase = 'early' | 'mid' | 'late'

export type LangCopy = Partial<Record<Lang, string>>

export type HouseKeyedCopy = Partial<Record<HouseNumber, LangCopy>>

export type WindowPhasedCopy = {
  default?: LangCopy
  early?: LangCopy
  mid?: LangCopy
  late?: LangCopy
}

export type HouseKeyedWindowedCopy = Partial<Record<HouseNumber, WindowPhasedCopy>>

export type SeasonalSunSignCopy = {
  full?: {
    default?: WindowPhasedCopy
    byHouse?: HouseKeyedWindowedCopy
  }
  baseline?: WindowPhasedCopy
}

export type InnerPlanetInSignCopy = {
  full?: { default?: LangCopy; byHouse?: HouseKeyedCopy }
}

export type PhasedAspectCopy = {
  applying?: LangCopy
  separating?: LangCopy
}

export type AspectFamily = 'axis' | 'tension' | 'flow'

export type AspectArchetypeTransit = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars'
export type AspectArchetypeNatal =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'asc'
  | 'mc'

export type AspectArchetypeKey = `${AspectArchetypeTransit}__${AspectArchetypeNatal}`

export type AspectArchetypeBody = Partial<
  Record<AspectArchetypeKey, Partial<Record<AspectFamily, PhasedAspectCopy>>>
>

// House-overlay sentence map for full transit-aspect-to-natal copy.
export type HouseOverlaySentence = Partial<Record<HouseNumber, LangCopy>>

export type TransitAspectToNatalCopy = {
  full?: PhasedAspectCopy
}

export type LunarDeixis = 'exact-day' | 'window'

export type LunarEventOnNatalCopy = {
  full?: { default?: LangCopy; window?: LangCopy }
}

export type CurrentMoonMoodCopy = {
  full?: {
    default?: LangCopy
    byNatalHouse?: Partial<Record<HouseNumber, LangCopy>>
  }
}

export type MercuryRetrogradeCopy = {
  full?: { default?: LangCopy }
}

type InsightTemplateBase = {
  id: string
  type: InsightType
  windowClass: WindowClass
  weight: number
  cooldownDays: number
}

export type SeasonalSunSignTemplate = InsightTemplateBase & {
  type: 'seasonal-sun-sign'
  windowClass: 'seasonal'
  sign: ZodiacSign
  copy: SeasonalSunSignCopy
}

export type InnerPlanetInSignTemplate = InsightTemplateBase & {
  type: 'inner-planet-in-sign'
  windowClass: 'cycle'
  planet: InnerPlanet
  sign: ZodiacSign
  copy: InnerPlanetInSignCopy
  captionLine?: LangCopy
}

export type TransitAspectToNatalTemplate = InsightTemplateBase & {
  type: 'transit-aspect-to-natal'
  windowClass: 'aspect'
  aspect: CatalogAspect
  transitPlanet: PlanetKey
  natalTarget: NatalTarget
  copy: TransitAspectToNatalCopy
}

export type LunarEventOnNatalTemplate = InsightTemplateBase & {
  type: 'lunar-event-on-natal'
  windowClass: 'lunar'
  event: LunarEvent
  natalTarget: NatalTarget | HouseNumber
  copy: LunarEventOnNatalCopy
  captionLine?: LangCopy
}

export type CurrentMoonMoodTemplate = InsightTemplateBase & {
  type: 'current-moon-mood'
  windowClass: 'lunar'
  sign: ZodiacSign
  copy: CurrentMoonMoodCopy
  composerOpener?: LangCopy
  captionLine?: LangCopy
}

export type MercuryRetrogradeTemplate = InsightTemplateBase & {
  type: 'mercury-retrograde'
  windowClass: 'retrograde'
  station: RetrogradeStation
  copy: MercuryRetrogradeCopy
  captionLine?: LangCopy
}

export type InsightTemplate =
  | SeasonalSunSignTemplate
  | InnerPlanetInSignTemplate
  | TransitAspectToNatalTemplate
  | LunarEventOnNatalTemplate
  | CurrentMoonMoodTemplate
  | MercuryRetrogradeTemplate

export type GetCopyOptions = {
  natalHouse?: HouseNumber
  housesReliable?: boolean
  cuspUncertain?: boolean
  luminaryContact?: 'sun' | 'moon'
  phase?: AspectPhase
  windowPhase?: WindowPhase
  deixis?: LunarDeixis
}
