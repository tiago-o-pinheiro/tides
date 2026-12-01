import { type TranslationKey } from '@tides/translations'

export const LABEL_KINDS = ['theme', 'person', 'place'] as const

export type LabelKind = (typeof LABEL_KINDS)[number]

export const KIND_TITLE_KEY: Record<LabelKind, TranslationKey> = {
  theme: 'theme.page.eyebrow.theme',
  person: 'theme.page.eyebrow.person',
  place: 'theme.page.eyebrow.place',
}
