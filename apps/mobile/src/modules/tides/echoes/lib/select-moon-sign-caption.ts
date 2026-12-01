import { getMoonSign } from '@tides/astro'
import { getInsightTemplate } from '@tides/insights'
import type { SupportedLocale } from '@tides/translations'
import { isSignName } from '../../tides.layout'

/**
 * THE MOON's sign-aware caption, layer ON — reuses the shipped
 * `current-moon-mood` card catalog's `captionLine` and `composerOpener`
 * fields directly (echoes-phase-2-sky-spec.md §6.2/§6.4/§6.6), a synchronous,
 * zero-marginal-cost lookup keyed only by the Moon's current sign.
 * `composerOpener` is stored without its terminal period (its only other
 * consumer concatenates more text after it) — the period is appended here,
 * at the point of use, never in the stored field.
 *
 * Fallback order is locale-first across both fields before it ever reaches
 * `en`: a cell with a partial `captionLine` (some signs only carry the four
 * languages that overflowed the caption's width budget) must still resolve
 * through the requested locale's `composerOpener` rather than surface the
 * unrelated English `captionLine` string.
 */
export const selectMoonSignCaption = (now: Date, lang: SupportedLocale): string | null => {
  const sign = getMoonSign(now)
  if (sign === undefined || !isSignName(sign)) return null

  const template = getInsightTemplate(`current-moon-mood-${sign.toLowerCase()}`)
  if (template === undefined || template.type !== 'current-moon-mood') return null

  const localizedCaption = template.captionLine?.[lang]
  if (localizedCaption !== undefined) return localizedCaption

  const localizedOpener = template.composerOpener?.[lang]
  if (localizedOpener !== undefined) return `${localizedOpener}.`

  const englishCaption = template.captionLine?.en
  if (englishCaption !== undefined) return englishCaption

  const englishOpener = template.composerOpener?.en
  return englishOpener === undefined ? null : `${englishOpener}.`
}
