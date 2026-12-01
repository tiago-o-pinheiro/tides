import { Models } from '@tides/models'

const hasTemplatePrefix = (insight: Models.InsightItem, prefix: string): boolean =>
  typeof insight.contextJson?.templateId === 'string' &&
  insight.contextJson.templateId.startsWith(prefix)

export const isPatternRow = (insight: Models.InsightItem): boolean =>
  hasTemplatePrefix(insight, 'pattern-')

export const selectPatternRow = (
  insights: readonly Models.InsightItem[],
): Models.InsightItem | null => insights.find(isPatternRow) ?? null

export const selectPatternRows = (
  insights: readonly Models.InsightItem[],
): readonly Models.InsightItem[] => insights.filter(isPatternRow).slice(0, 5)

/**
 * The leaning rides its own envelope slot, never `items` — this is the
 * belt-and-braces check that keeps one out of the sky cards if it ever leaks
 * back into the array.
 */
export const isLeaningRow = (insight: Models.InsightItem): boolean =>
  hasTemplatePrefix(insight, 'leaning-')
