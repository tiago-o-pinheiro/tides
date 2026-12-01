import { Models } from '@tides/models'
import {
  effectiveAstrologyEnabled,
  hasValidBirthPlace,
  isValidBirthDate,
  parseBirthTime,
} from '@tides/astro'
import type { ThemeScheme } from '@tides/styleguide'
import { type SupportedLocale, type TranslationKey } from '@tides/translations'

export const DEV_LONG_PRESS_DELAY_MS = 1500

// Structurally identical to shared/hooks/use-birth-place-picker's
// SelectedBirthPlace — spelled out rather than imported so this module never
// pulls expo-location (and its react-native chain) into a plain-data helper.
export type SettingsPlaceInitial = {
  city: string
  country: string
  lat: number
  lng: number
}

export const splitPlaceLabel = (label: string): { city: string; country: string } => {
  const commaIdx = label.indexOf(',')
  if (commaIdx === -1) return { city: label.trim(), country: '' }
  return {
    city: label.slice(0, commaIdx).trim(),
    country: label.slice(commaIdx + 1).trim(),
  }
}

export const liveLocationInitial = (
  label: string | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined,
): SettingsPlaceInitial | null => {
  if (!label || lat == null || lng == null) return null
  const { city, country } = splitPlaceLabel(label)
  return { city, country, lat, lng }
}

export const birthPlaceInitial = (
  label: string | null | undefined,
  lat: number | null | undefined,
  lng: number | null | undefined,
): SettingsPlaceInitial | null => {
  if (!label || lat == null || lng == null) return null
  const { city, country } = splitPlaceLabel(label)
  return { city, country, lat, lng }
}

const FIND_A_HELPLINE_URL = 'https://findahelpline.com'

export const resolveSupportRegion = (): string => FIND_A_HELPLINE_URL

// The client half of the durable-state guarantee: an old server response or a
// stale cached user (the isUserShape guard only checks id + onboardedAt) may
// lack reflectionLens at runtime even though the type says it's required.
// Every mobile read goes through this function — none reads
// user.reflectionLens directly.
export const reflectionLensOf = (
  user: Pick<Models.User, 'reflectionLens'> | null | undefined,
): Models.ReflectionLens => {
  const value = user?.reflectionLens
  return typeof value === 'string' &&
    (Models.REFLECTION_LENSES as readonly string[]).includes(value)
    ? (value as Models.ReflectionLens)
    : 'gestalt'
}

export const REFLECTION_LENS_OPTION_LABEL_KEY: Record<Models.ReflectionLens, TranslationKey> = {
  gestalt: 'you.reflection.lens.option.gestalt',
  psychoanalysis: 'you.reflection.lens.option.psychoanalysis',
  cbt: 'you.reflection.lens.option.cbt',
  'neo-spiritual': 'you.reflection.lens.option.neo-spiritual',
}

export const SETTINGS_LANGUAGE_OPTION_LABEL_KEY: Record<SupportedLocale, TranslationKey> = {
  en: 'you.appearance.language.option.en',
  es: 'you.appearance.language.option.es',
  'pt-br': 'you.appearance.language.option.pt-br',
}

export const SETTINGS_THEME_OPTION_LABEL_KEY: Record<ThemeScheme, TranslationKey> = {
  dark: 'you.appearance.theme.option.dark',
  light: 'you.appearance.theme.option.light',
}

export const SETTINGS_THEME_OPTIONS: ReadonlyArray<ThemeScheme> = ['dark', 'light']

const LOCALE_TAG: Record<SupportedLocale, string> = {
  en: 'en-US',
  es: 'es-ES',
  'pt-br': 'pt-BR',
}

export const formatBirthDateDisplay = (
  isoDate: string | null | undefined,
  locale: SupportedLocale,
): string => {
  if (!isoDate) return ''
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) return ''
  const y = Number(match[1])
  const m = Number(match[2]) - 1
  const d = Number(match[3])
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return ''
  const date = new Date(Date.UTC(y, m, d))
  const tag = LOCALE_TAG[locale]
  const day = date.toLocaleDateString(tag, { day: 'numeric', timeZone: 'UTC' })
  const month = date.toLocaleDateString(tag, { month: 'short', timeZone: 'UTC' })
  const year = date.toLocaleDateString(tag, { year: 'numeric', timeZone: 'UTC' })
  return `${day} ${month} ${year}`
}

export const isBirthDateLocked = (
  user: Pick<Models.User, 'birthDate'> | null | undefined,
): boolean => Boolean(user && isValidBirthDate(user.birthDate))

export const isBirthPlaceLocked = (
  user:
    | (Pick<Models.User, 'birthPlace'> &
        Partial<Pick<Models.User, 'birthPlaceLat' | 'birthPlaceLng'>>)
    | null
    | undefined,
): boolean => Boolean(user && hasValidBirthPlace(user))

export const astrologyEnabledOf = (
  user: Partial<Models.User> | null | undefined,
): boolean => user ? effectiveAstrologyEnabled(user) : false

export const hasAnyBirthData = (
  user: Partial<Models.User> | null | undefined,
): boolean =>
  Boolean(
    user &&
      (user.birthDate ||
        user.birthTime ||
        user.birthPlace ||
        user.birthPlaceLat != null ||
        user.birthPlaceLng != null),
  )

export type MissingBirthDetailKind = 'birth-date' | 'birth-time' | 'birth-place'

export const firstMissingBirthDetail = (
  user: Partial<Models.User> | null | undefined,
): MissingBirthDetailKind | null => {
  if (!user || !isValidBirthDate(user.birthDate)) return 'birth-date'
  if (parseBirthTime(user.birthTime) === null) return 'birth-time'
  if (!hasValidBirthPlace(user)) return 'birth-place'
  return null
}
