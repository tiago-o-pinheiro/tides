import { type SupportedLocale } from '@tides/translations'

const formatters = new Map<SupportedLocale, Intl.DateTimeFormat>()

const formatterFor = (locale: SupportedLocale): Intl.DateTimeFormat => {
  const cached = formatters.get(locale)
  if (cached) return cached
  const created = new Intl.DateTimeFormat(locale, { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' })
  formatters.set(locale, created)
  return created
}

export const formatReminderHour = (hour: number, locale: SupportedLocale): string =>
  formatterFor(locale).format(new Date(Date.UTC(2000, 0, 1, hour)))
