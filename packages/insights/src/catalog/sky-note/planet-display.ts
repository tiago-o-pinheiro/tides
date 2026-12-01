import type { SkyAspectPlanet } from '@tides/astro'
import type { Lang } from '../../types'
import { BARE_PLANET_NAME } from '../../title-fragments'

const SUN_MID_SENTENCE_FORM: Record<Lang, string> = {
  en: 'the sun',
  es: 'el sol',
  'pt-br': 'o sol',
}

export const skyAspectPlanetDisplayName = (planet: SkyAspectPlanet, lang: Lang): string => {
  if (planet === 'sun') return SUN_MID_SENTENCE_FORM[lang]
  return BARE_PLANET_NAME[lang][planet]
}
