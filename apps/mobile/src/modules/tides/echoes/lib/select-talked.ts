import { type Models } from '@tides/models'
import { type SupportedLocale, type TranslationKey } from '@tides/translations'
import { labelWordOf } from '../../lib/label-word'

export const MAX_THEME_ROWS = 6

type Translate = (key: TranslationKey) => string

export const selectTalked = (
  overview: Models.EchoesOverview,
  translate: Translate,
  locale: SupportedLocale,
) => {
  const themes = overview.themes
    .flatMap((item) => {
      const word = labelWordOf(item.label, translate, locale)
      return word === null ? [] : [{ ...item, word }]
    })
    .slice(0, MAX_THEME_ROWS)
  const groups = [
    { kind: 'person' as const, labels: overview.people },
    { kind: 'place' as const, labels: overview.places },
  ].map((group) => ({
    kind: group.kind,
    labels: group.labels.flatMap((label) => {
      const word = labelWordOf(label, translate, locale)
      return word === null ? [] : [{ label, word }]
    }),
  })).filter((group) => group.labels.length > 0)
  return { themes, groups } as const
}
