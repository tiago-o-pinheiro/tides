
import { type SupportedLocale } from '@tides/translations'
import { useLanguageContext } from './language-context'

export const useLanguage = (): {
  language: SupportedLocale
  setLanguage: (next: SupportedLocale) => Promise<boolean>
} => {
  return useLanguageContext()
}
