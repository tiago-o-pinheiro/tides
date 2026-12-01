import type { Locale } from '../core/locale'
import { en } from './en'
import { es } from './es'
import { ptBr } from './pt-br'
import type { MarketingCopy } from './marketing-copy.types'

const MARKETING_COPY_BY_LOCALE: Record<Locale, MarketingCopy> = {
  en,
  es,
  'pt-br': ptBr,
}

export const getMarketingCopy = (locale: Locale): MarketingCopy => MARKETING_COPY_BY_LOCALE[locale]

export { getLegalLinkLabels } from './legal-link-labels'
export type { LegalLinkLabels } from './legal-link-labels'
export type {
  FeatureCopy,
  ListRowCopy,
  ListSectionCopy,
  MarketingCopy,
  NoticedCopy,
  OrbDemoCopy,
  SiteCopy,
  WriteFeatureCopy,
} from './marketing-copy.types'
