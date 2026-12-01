import { INSIGHT_TEMPLATES } from './catalog'
import type { InsightTemplate } from './types'

export const getInsightTemplate = (
  id: string,
): InsightTemplate | undefined =>
  INSIGHT_TEMPLATES.find((t) => t.id === id)

export const getAllInsightTemplates = (): InsightTemplate[] =>
  INSIGHT_TEMPLATES.slice()
