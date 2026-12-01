import type { HouseNumber, Lang, ZodiacSign } from '../types'

export type PhaseName =
  | 'new'
  | 'waxingCrescent'
  | 'firstQuarter'
  | 'waxingGibbous'
  | 'full'
  | 'waningGibbous'
  | 'thirdQuarter'
  | 'waningCrescent'

export type MindsetTimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'

export type MindsetTier = 'full' | 'half'

export type LangString = Record<Lang, string>

export type MoonSignTheme = {
  theme: LangString
  texture: LangString
}

export type HouseAreaTheme = {
  area: LangString
}

export type PhaseTone = {
  phaseTone: LangString
  phaseMotion: LangString
}

export type MindsetSky = {
  moonSign: ZodiacSign | null
  sunSign: ZodiacSign | null
  phase: PhaseName | null
  moonNatalHouse: HouseNumber | null
  cuspUncertain: boolean
}

export type MindsetMood = {
  descriptor: string
  intensity: 1 | 2 | 3 | 4 | 5
}

export type MindsetTokens = {
  locale: Lang
  timeOfDay: MindsetTimeOfDay
  moodWord: string
  moodIntensity: 1 | 2 | 3 | 4 | 5
  lifeArea: string | null
  phaseTone: string | null
  phaseMotion: string | null
  moonTheme: string | null
  moonTexture: string | null
  weather: string | null
  lead: 'house' | 'moonSign' | null
  cuspUncertain: boolean
}
