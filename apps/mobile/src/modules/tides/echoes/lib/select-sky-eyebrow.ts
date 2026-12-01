import type { TranslationKey } from '@tides/translations'
import type { SkyContact } from './select-sky-contact'

/**
 * One eyebrow per family, naming the kind of sky event — never the instance,
 * never the user, never a date. `A TURNING` covers the whole retrograde arc,
 * including the two shadow phases where Mercury is moving direct; `A MEETING`
 * is the lunar family's own verb in every shipped locale
 * (sky-plate-selection-verdict-2026-09-09 §6).
 */
export const selectSkyEyebrowKey = (contact: SkyContact): TranslationKey | null => {
  switch (contact.family) {
    case 'transit-aspect-to-natal':
      return 'notice.sky.eyebrow.aspect'
    case 'inner-planet-in-sign':
      return 'notice.sky.eyebrow.passage'
    case 'mercury-retrograde':
      return 'notice.sky.eyebrow.turning'
    case 'lunar-event-on-natal':
      return 'notice.sky.eyebrow.meeting'
    case 'moon-in-sign':
      return null
  }
}
