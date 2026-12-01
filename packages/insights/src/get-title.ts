import {
  ASC_PHRASE,
  ARTICLE_PLANET_NAME,
  ASPECT_VERB,
  BARE_PLANET_NAME,
  BE_IN_SIGN_VERB,
  LUNATION_NAME,
  LUNATION_ON_PHRASE,
  MC_PHRASE,
  MERCURY_RETROGRADE_STATION_TITLE,
  SIGN_NAME,
  isPossessivePlanet,
  movingFromIntoPhrase,
  nextSign,
  possessivePlanetPhrase,
  transitSubjectName,
} from './title-fragments'
import type { InsightTemplate, Lang, NatalTarget, ZodiacSign } from './types'

export type GetTitleOptions = {
  // Compatibility-only for historical callers. New full charts never carry
  // cusp uncertainty.
  cuspUncertain?: boolean
}

const capitalizedSignKey = (sign: ZodiacSign): string =>
  sign.length > 0 ? `${sign[0]!.toUpperCase()}${sign.slice(1)}` : sign

const resolveSignName = (lang: Lang, sign: ZodiacSign, templateId: string): string => {
  const name = SIGN_NAME[lang][sign] ?? SIGN_NAME.en[sign] ?? capitalizedSignKey(sign)
  if (!SIGN_NAME[lang][sign]) {
    console.error('[insight-title-tripwire] sign-name-fallback', {
      templateId,
      lang,
      sign,
      resolved: name,
    })
  }
  return name
}

const natalTargetPhrase = (lang: Lang, target: NatalTarget): string => {
  if (target === 'asc') return ASC_PHRASE[lang]
  if (target === 'mc') return MC_PHRASE[lang]
  if (isPossessivePlanet(target)) return possessivePlanetPhrase(lang, target)
  // jupiter/saturn as a natal target: not authored in the v1 catalog, kept as
  // a defensive fallback so the resolver stays total over `NatalTarget`.
  return `your ${target}`
}

export const getTitle = (
  template: InsightTemplate,
  lang: Lang,
  options: GetTitleOptions = {},
): string => {
  switch (template.type) {
    case 'current-moon-mood': {
      const sign = resolveSignName(lang, template.sign, template.id)
      return `${ARTICLE_PLANET_NAME[lang].moon} ${BE_IN_SIGN_VERB[lang]} ${sign}`
    }

    case 'seasonal-sun-sign': {
      if (options.cuspUncertain) {
        const from = resolveSignName(lang, template.sign, template.id)
        const into = resolveSignName(lang, nextSign(template.sign), template.id)
        return `${ARTICLE_PLANET_NAME[lang].sun} ${movingFromIntoPhrase(lang, from, into)}`
      }
      const sign = resolveSignName(lang, template.sign, template.id)
      return `${ARTICLE_PLANET_NAME[lang].sun} ${BE_IN_SIGN_VERB[lang]} ${sign}`
    }

    case 'inner-planet-in-sign': {
      const planetName = BARE_PLANET_NAME[lang][template.planet]
      if (options.cuspUncertain) {
        const from = resolveSignName(lang, template.sign, template.id)
        const into = resolveSignName(lang, nextSign(template.sign), template.id)
        return `${planetName} ${movingFromIntoPhrase(lang, from, into)}`
      }
      const sign = resolveSignName(lang, template.sign, template.id)
      return `${planetName} ${BE_IN_SIGN_VERB[lang]} ${sign}`
    }

    case 'mercury-retrograde': {
      return MERCURY_RETROGRADE_STATION_TITLE[template.station][lang]
    }

    case 'lunar-event-on-natal': {
      const lunationName = LUNATION_NAME[template.event][lang]
      const target = template.natalTarget
      const possessive =
        typeof target === 'number' ? `your ${target}` : natalTargetPhrase(lang, target)
      return LUNATION_ON_PHRASE(lang, lunationName, possessive)
    }

    case 'transit-aspect-to-natal': {
      const subject = transitSubjectName(lang, template.transitPlanet)
      const verb = ASPECT_VERB[template.aspect][lang]
      const natal = natalTargetPhrase(lang, template.natalTarget)
      return `${subject} ${verb} ${natal}`
    }
  }
}
