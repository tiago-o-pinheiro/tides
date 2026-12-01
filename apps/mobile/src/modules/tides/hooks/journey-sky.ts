import { Models } from '@tides/models'
import { isWaxing, type PhaseName } from '@tides/astro'
import { type Translation, type TranslationKey } from '@tides/translations'
import { isPhaseName, isSignName, MOON_PHASE_KEY, SIGN_KEY } from '../tides.layout'

type Translate = (id: TranslationKey, replace?: Translation['replace']) => string

export type SkyContext = {
  phaseLabel?: string
  moonPhase?: PhaseName
  moonIllumination?: number
  moonWaxing?: boolean
  moonInSign?: string
}

export const skyFromEntry = (
  entry: Models.MoodEntry,
  t: Translate,
  astrologyEnabled: boolean,
): SkyContext => {
  const sky: SkyContext = {}

  const m = entry.moonPhase
  if (m && typeof m.phase === 'string' && isPhaseName(m.phase)) {
    sky.phaseLabel = t(MOON_PHASE_KEY[m.phase])
    sky.moonPhase = m.phase
    if (typeof m.illumination === 'number') {
      sky.moonIllumination = m.illumination
      if (typeof m.age === 'number') {
        sky.moonWaxing = isWaxing(m.age)
      }
    }
  }

  const sign = entry.moonSign
  if (astrologyEnabled && typeof sign === 'string' && isSignName(sign)) {
    const signLabel = t(SIGN_KEY[sign])
    sky.moonInSign = sky.phaseLabel
      ? t('journey.sky.moon-phase-in-sign', { phase: sky.phaseLabel, sign: signLabel })
      : t('journey.sky.moon-in', { sign: signLabel })
  }

  return sky
}
