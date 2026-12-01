import { describe, expect, it } from 'vitest'
import { getAllInsightTemplates } from '@tides/insights'
import type {
  InnerPlanetInSignTemplate,
  LunarEventOnNatalTemplate,
  MercuryRetrogradeTemplate,
} from '@tides/insights'
import { reusedCatalogLine } from './reused-catalog-line'

const NON_ENGLISH_LOCALES = ['es',  'pt-br'] as const

type ReusedCatalogTemplate = MercuryRetrogradeTemplate | InnerPlanetInSignTemplate | LunarEventOnNatalTemplate

const isReusedCatalogTemplate = (
  template: ReturnType<typeof getAllInsightTemplates>[number],
): template is ReusedCatalogTemplate =>
  template.type === 'mercury-retrograde' ||
  template.type === 'inner-planet-in-sign' ||
  template.type === 'lunar-event-on-natal'

describe('[reusedCatalogLine captionLine locale parity]', () => {
  it('Given a captionLine cell missing the requested locale, should never resolve to the English captionLine verbatim', () => {
    const templates = getAllInsightTemplates().filter(isReusedCatalogTemplate)

    const leaks = templates.flatMap((template) => {
      const englishCaption = template.captionLine?.en
      if (englishCaption === undefined) return []

      return NON_ENGLISH_LOCALES.filter((locale) => template.captionLine?.[locale] === undefined).flatMap(
        (locale) => {
          const resolved = reusedCatalogLine(template.id, locale)
          return resolved === englishCaption ? [`${template.id} leaks English captionLine into ${locale}`] : []
        },
      )
    })

    expect(leaks).toEqual([])
  })
})
