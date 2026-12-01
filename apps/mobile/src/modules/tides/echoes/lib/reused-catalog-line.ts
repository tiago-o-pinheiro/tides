import { extractSignOpener, getCopy, getInsightTemplate } from '@tides/insights'
import type { InsightTemplate } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'

/**
 * `captionLine` is additive, present only on the cells whose vetted `copy`
 * prose overflows the caption's clamp (echoes-phase-2-sky-spec.md §6.4/§7.3–
 * §7.5) — it already carries its terminal period, unlike `composerOpener`.
 * Most cells have none; the `extractSignOpener` fallback below is the
 * common path, not the exception.
 *
 * None of `mercury-retrograde`, `inner-planet-in-sign`, or `lunar-event-on-natal`
 * carry a `composerOpener` field, so the requested locale's own `captionLine`
 * key is the only thing this can resolve — a partial cell missing that key
 * returns null and lets `reusedCatalogLine` fall through to the fully
 * four-locale-authored full catalog copy, rather than leak `en`.
 */
export const captionLineOf = (template: InsightTemplate, locale: SupportedLocale): string | null => {
  if (!('captionLine' in template) || template.captionLine === undefined) return null
  return template.captionLine[locale] ?? null
}

export const reusedCatalogLine = (
  templateId: string,
  locale: SupportedLocale,
): string | null => {
  const template = getInsightTemplate(templateId)
  if (template === undefined) return null

  const trimmed = captionLineOf(template, locale)
  if (trimmed !== null) return trimmed

  const body = getCopy(template, 'full', locale, {})
  if (body === undefined) return null
  return extractSignOpener(body) ?? body
}
