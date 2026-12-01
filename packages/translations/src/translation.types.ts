import { type translations } from './en'

export type TranslationKey = keyof typeof translations

export type Interpolation = Record<string, string>

export type Translation = {
  id: TranslationKey
  replace?: Interpolation
}
