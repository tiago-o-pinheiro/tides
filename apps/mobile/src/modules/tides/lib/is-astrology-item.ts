import { type Models } from '@tides/models'

export const ASTROLOGY_TEMPLATE_ID_PREFIXES = [
  'seasonal-sun-',
  'current-moon-mood-',
  'inner-planet-',
  'transit-aspect-',
  'lunar-event-',
  'mercury-retrograde-',
] as const

export const ASTROLOGY_PATTERN_TEMPLATE_IDS: readonly string[] = [
  'pattern-moon-sign',
  'pattern-natal-moon',
]

export const SKY_ONLY_PATTERN_TEMPLATE_IDS: readonly string[] = [
  'pattern-warmth',
  'pattern-pressure',
  'pattern-humidity',
  'pattern-cloud',
  'pattern-wind',
  'pattern-rain',
  'pattern-bright',
  'pattern-daylight',
  'pattern-weather-kind',
  'pattern-moon-phase',
  'pattern-pressure-fall',
  'pattern-rain-lead',
]

export const isAstrologyTemplateId = (templateId: string): boolean =>
  ASTROLOGY_PATTERN_TEMPLATE_IDS.includes(templateId) ||
  ASTROLOGY_TEMPLATE_ID_PREFIXES.some((prefix) => templateId.startsWith(prefix))

export const isAstrologyItem = (item: Pick<Models.InsightItem, 'contextJson'>): boolean => {
  const templateId = item.contextJson?.templateId
  return templateId !== undefined && isAstrologyTemplateId(templateId)
}
