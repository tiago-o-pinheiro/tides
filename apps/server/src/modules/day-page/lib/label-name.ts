import { dictionaries, translate, type SupportedLocale, type TranslationKey } from '@tides/translations'

type LabelIdentity = { kind: string; key: string; display: string | null }

export const labelNameOf = (label: LabelIdentity, locale: SupportedLocale): string | null => {
  if (label.kind === 'theme') {
    const id = `label.theme.${label.key}`
    return Object.hasOwn(dictionaries.en, id) ? translate({ id: id as TranslationKey }, locale) : null
  }
  const display = label.display?.trim() ?? ''
  return display.length > 0 ? display : null
}
