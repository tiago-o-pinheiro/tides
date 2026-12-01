import type { SupportedLocale, TranslationKey } from '@tides/translations'
import type { AspectGlyph } from '@tides/ui'
import type { TranslateFn } from '../../../language'
import { reusedCatalogLine } from './reused-catalog-line'
import { selectMoonSignCaption } from './select-moon-sign-caption'
import type { SkyContact } from './select-sky-contact'

const aspectLineKey = (
  aspectType: AspectGlyph,
  phase: 'applying' | 'separating',
): TranslationKey => `notice.sky.contact.aspect.${aspectType}.${phase}.v1`

/**
 * THE SKY row's caption, per family (echoes-phase-2-sky-spec.md §7). Three
 * of the four families reuse the existing card catalogs' Minimal-tier
 * opener; the aspect family carries new, dedicated content because the
 * card catalog's own voice never compresses to a one-line caption.
 */
export const selectSkyLine = (
  contact: SkyContact,
  locale: SupportedLocale,
  t: TranslateFn,
): string | null => {
  switch (contact.family) {
    case 'inner-planet-in-sign':
      return reusedCatalogLine(`inner-planet-${contact.planet}-in-${contact.sign}`, locale)

    case 'mercury-retrograde':
      return reusedCatalogLine(`mercury-retrograde-${contact.station}`, locale)

    case 'transit-aspect-to-natal':
      return t(aspectLineKey(contact.aspect, contact.phase))

    case 'lunar-event-on-natal': {
      const eventSlug = contact.event === 'new' ? 'new-moon' : 'full-moon'
      return reusedCatalogLine(`lunar-event-${eventSlug}-on-natal-${contact.target}`, locale)
    }

    case 'moon-in-sign':
      return selectMoonSignCaption(new Date(), locale)
  }
}
