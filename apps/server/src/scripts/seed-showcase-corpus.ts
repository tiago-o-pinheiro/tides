import { normalizeLocale } from '@tides/translations'
import { type Station } from './seed-journey-content'
import { type AnniversaryPeriod, type ShowcaseLocale } from './seed-showcase-logic'
import {
  SHOWCASE_ANNIVERSARY_EN,
  SHOWCASE_REFLECTIONS_EN,
  SHOWCASE_TODAY_EN,
} from './seed-showcase-content'
import {
  SHOWCASE_ANNIVERSARY_ES,
  SHOWCASE_REFLECTIONS_ES,
  SHOWCASE_TODAY_ES,
} from './seed-showcase-content.es'
import {
  SHOWCASE_ANNIVERSARY_PT_BR,
  SHOWCASE_REFLECTIONS_PT_BR,
  SHOWCASE_TODAY_PT_BR,
} from './seed-showcase-content.pt-br'

export type ShowcaseCorpus = {
  readonly reflections: Record<Station, string[]>
  readonly anniversary: Record<AnniversaryPeriod, string>
  readonly today: string
}

export const SHOWCASE_CORPORA: Record<ShowcaseLocale, ShowcaseCorpus> = {
  en: { reflections: SHOWCASE_REFLECTIONS_EN, anniversary: SHOWCASE_ANNIVERSARY_EN, today: SHOWCASE_TODAY_EN },
  es: { reflections: SHOWCASE_REFLECTIONS_ES, anniversary: SHOWCASE_ANNIVERSARY_ES, today: SHOWCASE_TODAY_ES },
  'pt-br': {
    reflections: SHOWCASE_REFLECTIONS_PT_BR,
    anniversary: SHOWCASE_ANNIVERSARY_PT_BR,
    today: SHOWCASE_TODAY_PT_BR,
  },
}

export const showcaseLocaleOf = (language: string | null | undefined): ShowcaseLocale =>
  normalizeLocale(language)
