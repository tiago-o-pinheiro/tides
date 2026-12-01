import type { Lang } from '../types'
import type {
  MindsetMood,
  MindsetSky,
  MindsetTier,
  MindsetTimeOfDay,
  MindsetTokens,
} from './types'
import { moonSignThemes, seasonTones } from './moon-sign-themes'
import { houseAreaThemes } from './house-area-themes'
import { phaseTones } from './phase-tones'

export type BuildMindsetTokensInput = {
  locale: Lang
  timeOfDay: MindsetTimeOfDay
  mood: MindsetMood
  sky: MindsetSky | null
  tier: MindsetTier
  weather: string | null
}

export const buildMindsetTokens = (input: BuildMindsetTokensInput): MindsetTokens => {
  const { locale, timeOfDay, mood, sky, tier, weather } = input

  const base: MindsetTokens = {
    locale,
    timeOfDay,
    moodWord: mood.descriptor,
    moodIntensity: mood.intensity,
    lifeArea: null,
    phaseTone: null,
    phaseMotion: null,
    moonTheme: null,
    moonTexture: null,
    weather: weather ?? null,
    lead: null,
    cuspUncertain: sky?.cuspUncertain ?? false,
  }

  if (!sky) return base

  if (sky.phase) {
    base.phaseTone = phaseTones[sky.phase].phaseTone[locale]
    base.phaseMotion = phaseTones[sky.phase].phaseMotion[locale]
  }

  const houseEligible = tier === 'full' && sky.moonNatalHouse !== null
  const moonAvailable = sky.moonSign !== null

  if (houseEligible) {
    base.lifeArea = houseAreaThemes[sky.moonNatalHouse!].area[locale]
    base.lead = 'house'
    if (moonAvailable) {
      base.moonTheme = moonSignThemes[sky.moonSign!].theme[locale]
      base.moonTexture = moonSignThemes[sky.moonSign!].texture[locale]
    }
    return base
  }

  if (moonAvailable) {
    base.moonTheme = moonSignThemes[sky.moonSign!].theme[locale]
    base.moonTexture = moonSignThemes[sky.moonSign!].texture[locale]
    base.lead = 'moonSign'
    return base
  }

  if (sky.sunSign) {
    base.moonTheme = seasonTones[sky.sunSign].theme[locale]
    base.lead = 'moonSign'
  }

  return base
}
