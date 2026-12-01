import { SIGN_NAME } from '../../title-fragments'
import type { Lang, ZodiacSign } from '../../types'
import { skyAspectPlanetDisplayName } from './planet-display'
import { moonPassageCopy } from './moon-passage'
import { moonIngressCopy, moonIngressAnticipationCopy } from './moon-ingress'
import { quarterMoonCopy, quarterMoonCopySignFree } from './quarter-moon'
import {
  lunationCopy,
  lunationCopySignFree,
  lunationEclipseCopy,
  lunationAnticipationCopy,
  lunationAnticipationCopySignFree,
} from './lunation'
import { sunIngressCopy, sunIngressAnticipationCopy } from './sun-ingress'
import {
  innerPlanetIngressCopy,
  innerPlanetIngressAnticipationCopy,
} from './inner-planet-ingress'
import { mercuryStationCopy } from './mercury-station'
import { skyAspectCopy } from './sky-aspect'
import { moonGlowCopy } from './moon-glow'
import type { SkyNoteCopy } from './types'

export type SkyNoteWorstCase = {
  coordinate: string
  lang: Lang
  text: string
}

export type SkyNoteTextMeasure = (text: string, lang: Lang) => number

const LANGS: readonly Lang[] = ['en', 'es', 'pt-br']
const SIGNS: readonly ZodiacSign[] = Object.keys(SIGN_NAME.en) as ZodiacSign[]

const SKY_ASPECT_WORST_CASE: Record<
  'meeting' | 'flow' | 'tension',
  ['sun' | 'mercury', 'mercury' | 'venus' | 'mars']
> = {
  meeting: ['sun', 'mercury'],
  flow: ['mercury', 'venus'],
  tension: ['mercury', 'mars'],
}

const charCount: SkyNoteTextMeasure = (text) => text.length

const interpolate = (text: string, replace: Record<string, string>): string =>
  text.replaceAll(/\$\{([^${}]*)\}/g, (placeholder, key: string) => replace[key] ?? placeholder)

export const expandSkyNoteWorstCases = (
  measure: SkyNoteTextMeasure = charCount,
): readonly SkyNoteWorstCase[] => {
  const widestSignName = (lang: Lang): string =>
    SIGNS.map((sign) => SIGN_NAME[lang][sign]).sort(
      (a, b) => measure(b, lang) - measure(a, lang),
    )[0]!

  const withSign = (lang: Lang): Record<string, string> => ({
    sign: widestSignName(lang),
    moonSign: widestSignName(lang),
  })

  const noReplace = (): Record<string, string> => ({})

  const cases: SkyNoteWorstCase[] = []

  const expand = (
    coordinatePrefix: string,
    copy: SkyNoteCopy,
    replace: (lang: Lang) => Record<string, string>,
  ): void => {
    for (const lang of LANGS) {
      cases.push({
        coordinate: `${coordinatePrefix} :: ${lang}`,
        lang,
        text: interpolate(copy[lang], replace(lang)),
      })
    }
  }

  for (const sign of SIGNS) {
    for (const tide of ['waxing', 'waning'] as const) {
      moonPassageCopy[sign][tide].forEach((copy, i) => {
        expand(`moon-passage.${sign}.${tide}.${i}`, copy, noReplace)
      })
    }
    moonIngressCopy[sign].forEach((copy, i) => {
      expand(`moon-ingress.${sign}.${i}`, copy, noReplace)
    })
    expand(`sun-ingress.${sign}`, sunIngressCopy[sign], noReplace)
  }

  moonIngressAnticipationCopy.forEach((copy, i) => {
    expand(`moon-ingress.anticipation.${i}`, copy, withSign)
  })

  for (const quarter of ['first', 'last'] as const) {
    quarterMoonCopy[quarter].forEach((copy, i) => {
      expand(`quarter-moon.${quarter}.${i}`, copy, withSign)
    })
    quarterMoonCopySignFree[quarter].forEach((copy, i) => {
      expand(`quarter-moon.${quarter}.sign-free.${i}`, copy, noReplace)
    })
  }

  for (const event of ['new', 'full'] as const) {
    lunationCopy[event].forEach((copy, i) => {
      expand(`lunation.${event}.${i}`, copy, withSign)
    })
    lunationCopySignFree[event].forEach((copy, i) => {
      expand(`lunation.${event}.sign-free.${i}`, copy, noReplace)
    })
    expand(`lunation.${event}.eclipse`, lunationEclipseCopy[event], noReplace)
    lunationAnticipationCopy[event].forEach((copy, i) => {
      expand(`lunation.${event}.anticipation.${i}`, copy, withSign)
    })
    lunationAnticipationCopySignFree[event].forEach((copy, i) => {
      expand(`lunation.${event}.anticipation.sign-free.${i}`, copy, noReplace)
    })
  }

  sunIngressAnticipationCopy.forEach((copy, i) => {
    expand(`sun-ingress.anticipation.${i}`, copy, withSign)
  })

  for (const planet of ['mercury', 'venus', 'mars'] as const) {
    innerPlanetIngressCopy[planet].forEach((copy, i) => {
      expand(`inner-planet-ingress.${planet}.${i}`, copy, withSign)
    })
    innerPlanetIngressAnticipationCopy[planet].forEach((copy, i) => {
      expand(`inner-planet-ingress.${planet}.anticipation.${i}`, copy, withSign)
    })
  }

  for (const direction of ['rx', 'direct'] as const) {
    mercuryStationCopy[direction].forEach((copy, i) => {
      expand(`mercury-station.${direction}.${i}`, copy, withSign)
    })
  }

  for (const aspectFamily of ['meeting', 'flow', 'tension'] as const) {
    const [planetA, planetB] = SKY_ASPECT_WORST_CASE[aspectFamily]
    skyAspectCopy[aspectFamily].forEach((copy, i) => {
      expand(`sky-aspect.${aspectFamily}.${i}`, copy, (lang) => ({
        planetA: skyAspectPlanetDisplayName(planetA, lang),
        planetB: skyAspectPlanetDisplayName(planetB, lang),
      }))
    })
  }

  for (const bucket of ['dark', 'thin', 'half', 'full'] as const) {
    for (const tide of ['waxing', 'waning'] as const) {
      moonGlowCopy[bucket][tide].forEach((copy, i) => {
        expand(`moon-glow.${bucket}.${tide}.${i}`, copy, noReplace)
      })
    }
  }

  return cases
}
