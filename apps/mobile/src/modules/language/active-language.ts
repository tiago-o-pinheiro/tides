import { type SupportedLocale } from '@tides/translations'

let activeLanguage: SupportedLocale = 'en'
let activeLanguageSet = false

export const setActiveLanguage = (next: SupportedLocale): void => {
  activeLanguage = next
  activeLanguageSet = true
}

export const getActiveLanguage = (): SupportedLocale => activeLanguage

export const getActiveLanguageIfSet = (): SupportedLocale | null =>
  activeLanguageSet ? activeLanguage : null
