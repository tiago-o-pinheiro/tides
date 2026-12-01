import { type Models } from '@tides/models'
import { dictionaries, type SupportedLocale, type TranslationKey } from '@tides/translations'

type LabelIdentity = Pick<Models.EntryLabel, 'kind' | 'key' | 'display'>

const themeKeyOf = (key: string): TranslationKey | null => {
  const candidate = `label.theme.${key}`
  return Object.hasOwn(dictionaries.en, candidate) ? (candidate as TranslationKey) : null
}

export const labelWordOf = (
  label: LabelIdentity,
  translate: (key: TranslationKey) => string,
  locale: SupportedLocale,
): string | null => {
  if (label.kind === 'theme') {
    const key = themeKeyOf(label.key)
    if (key === null || !Object.hasOwn(dictionaries[locale], key)) return null
    return translate(key)
  }
  const display = label.display?.trim() ?? ''
  return display.length > 0 ? display : null
}
