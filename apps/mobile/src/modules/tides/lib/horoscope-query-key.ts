import { type SupportedLocale } from '@tides/translations'

export const horoscopeQueryKey = (
  userId: string,
  language: SupportedLocale,
): readonly string[] => ['insight', 'current', 'horoscope', userId, language]
