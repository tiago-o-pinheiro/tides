import { dictionaries } from '@tides/translations'
import type { Locale } from '../core/locale'

export type LegalLinkLabels = {
  privacy: string
  terms: string
}

export const getLegalLinkLabels = (locale: Locale): LegalLinkLabels => ({
  privacy: dictionaries[locale]['auth.terms.privacy-link'],
  terms: dictionaries[locale]['auth.terms.terms-link'],
})
