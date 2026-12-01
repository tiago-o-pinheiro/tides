import type { MindsetTimeOfDay } from '@tides/insights'
import { translate, type SupportedLocale, type TranslationKey } from '@tides/translations'
import { wmoConditionKey, type SkyConditionCategory } from './wmo-to-words'

export type WeatherForPrompt = {
  temperatureC: number | null
  weatherCode: number | null
  cloudCoverPct: number | null
  precipitationMm: number | null
}

export type MoonForPrompt = {
  phase?: string | undefined
  illumination?: number | undefined
}

export type ThemeTokensForPrompt = {
  lifeArea: string | null
  signTheme: string | null
  phaseTone: string | null
}

export type MomentForPrompt = {
  weekday: string | null
  partOfDay: MindsetTimeOfDay
  localTime: string | null
  minutesFromSunrise: number | null
  minutesFromSunset: number | null
}

export type SkyForPrompt = {
  apparentTemperatureC: number | null
  windSpeedMs: number | null
  pressureDeltaHpa: number | null
}

export type SinceLastForPrompt = {
  daysAgo: number
  temperatureDeltaC: number | null
  conditionChange: { from: SkyConditionCategory; to: SkyConditionCategory } | null
  sunsetDrift: { minutes: number; daysAgo: number } | null
}

export type PatternForPrompt = {
  sameWord: {
    daysAgo: number
    alsoPartOfDay: MindsetTimeOfDay | null
    alsoCondition: SkyConditionCategory | null
  } | null
  intensityTrend: 'more' | 'less' | null
  monthKeyword: { ordinal: number; keyword: string } | null
}

export const FEELS_LIKE_MIN_DELTA_C = 3
export const WIND_BREEZY_MIN_KMH = 20
export const WIND_WINDY_MIN_KMH = 39
export const PRESSURE_MIN_DELTA_HPA = 4
export const SUNSET_DRIFT_NOTICEABLE_MIN_MINUTES = 26
export const SUN_RELATION_WORDS_MAX_MINUTES = 59

const t = (locale: SupportedLocale, id: TranslationKey, replace?: Record<string, string>): string =>
  translate(replace ? { id, replace } : { id }, locale)

const INTENSITY_WORDS: Record<number, string> = {
  1: 'barely',
  2: 'a little',
  3: 'somewhat',
  4: 'a lot',
  5: 'very much',
}

export const intensityLabel = (intensity: number): string => {
  const word = INTENSITY_WORDS[intensity]
  return word === undefined ? `felt (${intensity} of 5)` : `felt ${word} (${intensity} of 5)`
}

const MOON_KEYS: Record<string, TranslationKey> = {
  new: 'sky.moon.new',
  full: 'sky.moon.full',
  firstquarter: 'sky.moon.first-quarter',
  thirdquarter: 'sky.moon.last-quarter',
  lastquarter: 'sky.moon.last-quarter',
  waxingcrescent: 'sky.moon.waxing-crescent',
  waxinggibbous: 'sky.moon.waxing-gibbous',
  waninggibbous: 'sky.moon.waning-gibbous',
  waningcrescent: 'sky.moon.waning-crescent',
}

export const moonPhasePhrase = (
  phase: string | undefined | null,
  locale: SupportedLocale,
): string | null => {
  if (!phase) return null
  const key = MOON_KEYS[phase.replace(/[-_\s]/g, '').toLowerCase()]
  return key ? t(locale, key) : null
}

const WEEKDAY_KEYS: Record<string, TranslationKey> = {
  sunday: 'journey.date.weekday.long.0',
  monday: 'journey.date.weekday.long.1',
  tuesday: 'journey.date.weekday.long.2',
  wednesday: 'journey.date.weekday.long.3',
  thursday: 'journey.date.weekday.long.4',
  friday: 'journey.date.weekday.long.5',
  saturday: 'journey.date.weekday.long.6',
}

const PART_KEYS: Record<MindsetTimeOfDay, TranslationKey> = {
  morning: 'sky.moment.part.morning',
  afternoon: 'sky.moment.part.afternoon',
  evening: 'sky.moment.part.evening',
  night: 'sky.moment.part.night',
}

const CATEGORY_KEYS: Record<SkyConditionCategory, TranslationKey> = {
  clear: 'weather.clear',
  cloud: 'weather.cloudy',
  rain: 'weather.rain',
  snow: 'weather.snow',
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

const hoursOf = (minutes: number): string => String(Math.max(1, Math.round(minutes / 60)))

const relation = (
  locale: SupportedLocale,
  minutes: number,
  near: TranslationKey,
  hours: TranslationKey,
): string =>
  minutes <= SUN_RELATION_WORDS_MAX_MINUTES
    ? t(locale, near)
    : t(locale, hours, { hours: hoursOf(minutes) })

export const sunRelationWords = (moment: MomentForPrompt, locale: SupportedLocale): string | null => {
  const { minutesFromSunrise, minutesFromSunset } = moment
  if (minutesFromSunrise !== null && minutesFromSunrise < 0) {
    return relation(locale, -minutesFromSunrise, 'sky.sun.shortly-before-sunrise', 'sky.sun.hours-before-sunrise')
  }
  if (minutesFromSunset !== null) {
    return minutesFromSunset >= 0
      ? relation(locale, minutesFromSunset, 'sky.sun.just-after-sunset', 'sky.sun.hours-after-sunset')
      : relation(locale, -minutesFromSunset, 'sky.sun.shortly-before-sunset', 'sky.sun.hours-before-sunset')
  }
  if (minutesFromSunrise !== null) {
    return relation(locale, minutesFromSunrise, 'sky.sun.just-after-sunrise', 'sky.sun.hours-after-sunrise')
  }
  return null
}

export const momentLine = (
  moment: MomentForPrompt | null | undefined,
  locale: SupportedLocale,
): string | null => {
  if (!moment) return null
  const weekdayKey = moment.weekday ? WEEKDAY_KEYS[moment.weekday.toLowerCase()] : undefined
  const part = t(locale, PART_KEYS[moment.partOfDay])
  const when = weekdayKey ? `${t(locale, weekdayKey)} ${part}` : capitalize(part)
  const parts = [when]
  if (moment.localTime) parts.push(t(locale, 'sky.moment.local-time', { time: moment.localTime }))
  const sun = sunRelationWords(moment, locale)
  if (sun) parts.push(sun)
  return `Moment: ${parts.join(', ')}`
}

export const holdsChosenWord = (descriptor: string): boolean => descriptor.trim().length > 0

export const wordLine = (descriptor: string, intensity: number): string | null =>
  holdsChosenWord(descriptor) ? `Word they chose: "${descriptor}" — ${intensityLabel(intensity)}` : null

export const windWords = (
  windSpeedMs: number | null | undefined,
  locale: SupportedLocale,
): string | null => {
  if (windSpeedMs === null || windSpeedMs === undefined) return null
  const kmh = Math.round(windSpeedMs * 3.6)
  if (kmh >= WIND_WINDY_MIN_KMH) return t(locale, 'sky.wind.windy')
  if (kmh >= WIND_BREEZY_MIN_KMH) return t(locale, 'sky.wind.breezy')
  return null
}

export const skyWords = (
  weather: WeatherForPrompt | null,
  sky: SkyForPrompt | null | undefined,
  moonPhase: MoonForPrompt | null,
  locale: SupportedLocale,
): string | null => {
  const parts: string[] = []
  if (weather) {
    const conditionKey = wmoConditionKey(weather.weatherCode)
    if (conditionKey) parts.push(t(locale, conditionKey))
    if (weather.temperatureC !== null) {
      const temperature = Math.round(weather.temperatureC)
      const apparent = sky?.apparentTemperatureC ?? null
      const feelsLike =
        apparent !== null && Math.abs(apparent - weather.temperatureC) >= FEELS_LIKE_MIN_DELTA_C
          ? ` (${t(locale, 'sky.feels-like', { temp: String(Math.round(apparent)) })})`
          : ''
      parts.push(`${temperature}°C${feelsLike}`)
    }
    const wind = windWords(sky?.windSpeedMs, locale)
    if (wind) parts.push(wind)
    if (sky?.pressureDeltaHpa !== null && sky?.pressureDeltaHpa !== undefined) {
      if (sky.pressureDeltaHpa <= -PRESSURE_MIN_DELTA_HPA) parts.push(t(locale, 'sky.pressure.falling'))
      else if (sky.pressureDeltaHpa >= PRESSURE_MIN_DELTA_HPA) parts.push(t(locale, 'sky.pressure.rising'))
    }
  }
  const moon = moonPhasePhrase(moonPhase?.phase, locale)
  if (moon) parts.push(moon)
  return parts.length > 0 ? parts.join(', ') : null
}

export const skyLine = (
  weather: WeatherForPrompt | null,
  sky: SkyForPrompt | null | undefined,
  moonPhase: MoonForPrompt | null,
  locale: SupportedLocale,
): string | null => {
  const words = skyWords(weather, sky, moonPhase, locale)
  return words ? `Sky: ${words}` : null
}

const daysAgoWords = (days: number, locale: SupportedLocale): string =>
  days === 1
    ? t(locale, 'sky.since.one-day-ago')
    : t(locale, 'sky.since.days-ago', { days: String(days) })

const roughAgoWords = (days: number, locale: SupportedLocale): string => {
  if (days <= 17) return t(locale, 'sky.since.two-weeks-ago')
  if (days <= 24) return t(locale, 'sky.since.three-weeks-ago')
  return t(locale, 'sky.since.a-month-ago')
}

const sunsetDriftKey = (minutes: number): TranslationKey => {
  const noticeable = Math.abs(minutes) >= SUNSET_DRIFT_NOTICEABLE_MIN_MINUTES
  if (minutes < 0) {
    return noticeable ? 'sky.since.sunset-noticeably-earlier' : 'sky.since.sunset-little-earlier'
  }
  return noticeable ? 'sky.since.sunset-noticeably-later' : 'sky.since.sunset-little-later'
}

export const sinceLastLine = (
  sinceLast: SinceLastForPrompt | null | undefined,
  locale: SupportedLocale,
): string | null => {
  if (!sinceLast) return null
  const clauses: string[] = []
  if (sinceLast.temperatureDeltaC !== null) {
    const delta = String(Math.round(Math.abs(sinceLast.temperatureDeltaC)))
    const key = sinceLast.temperatureDeltaC < 0 ? 'sky.since.colder' : 'sky.since.warmer'
    clauses.push(t(locale, key, { delta }))
  }
  if (sinceLast.conditionChange) {
    clauses.push(
      t(locale, 'sky.since.condition', {
        now: t(locale, CATEGORY_KEYS[sinceLast.conditionChange.to]),
        then: t(locale, CATEGORY_KEYS[sinceLast.conditionChange.from]),
      }),
    )
  }
  if (sinceLast.sunsetDrift) {
    const { minutes, daysAgo } = sinceLast.sunsetDrift
    clauses.push(t(locale, sunsetDriftKey(minutes), { when: roughAgoWords(daysAgo, locale) }))
  }
  if (clauses.length === 0) return null
  return `Since their last entry (${daysAgoWords(sinceLast.daysAgo, locale)}): ${clauses.join(', ')}`
}

const ORDINAL_KEYS: Record<number, TranslationKey> = {
  3: 'sky.ordinal.3',
  4: 'sky.ordinal.4',
  5: 'sky.ordinal.5',
  6: 'sky.ordinal.6',
  7: 'sky.ordinal.7',
}

export const ordinalWord = (n: number, locale: SupportedLocale): string => {
  const key = ORDINAL_KEYS[n]
  if (key) return t(locale, key)
  return locale === 'en' ? `${n}th` : `${n}ª`
}

const ALSO_PART_KEYS: Record<MindsetTimeOfDay, TranslationKey> = {
  morning: 'sky.pattern.also-part.morning',
  afternoon: 'sky.pattern.also-part.afternoon',
  evening: 'sky.pattern.also-part.evening',
  night: 'sky.pattern.also-part.night',
}

const ALSO_CONDITION_KEYS: Partial<Record<SkyConditionCategory, TranslationKey>> = {
  rain: 'sky.pattern.also-condition.rain',
  snow: 'sky.pattern.also-condition.snow',
}

export const patternLine = (
  pattern: PatternForPrompt | null | undefined,
  locale: SupportedLocale,
): string | null => {
  if (!pattern) return null
  const clauses: string[] = []
  if (pattern.sameWord) {
    const { daysAgo, alsoPartOfDay, alsoCondition } = pattern.sameWord
    const conditionKey = alsoCondition ? ALSO_CONDITION_KEYS[alsoCondition] : undefined
    const extras = [
      alsoPartOfDay ? t(locale, ALSO_PART_KEYS[alsoPartOfDay]) : null,
      conditionKey ? t(locale, conditionKey) : null,
    ].filter((extra): extra is string => extra !== null)
    const base = t(locale, 'sky.pattern.same-word', { when: daysAgoWords(daysAgo, locale) })
    clauses.push(extras.length > 0 ? `${base}, ${extras.join(', ')}` : base)
  }
  if (pattern.intensityTrend) {
    const key = pattern.intensityTrend === 'more' ? 'sky.pattern.trend.more' : 'sky.pattern.trend.less'
    clauses.push(t(locale, key))
  }
  if (pattern.monthKeyword) {
    clauses.push(
      t(locale, 'sky.pattern.month-keyword', {
        ordinal: ordinalWord(pattern.monthKeyword.ordinal, locale),
        keyword: pattern.monthKeyword.keyword,
      }),
    )
  }
  if (clauses.length === 0) return null
  return `Their own recent pattern: ${clauses.slice(0, 3).join(' · ')}`
}

export const alsoInTheAirLine = (tokens: ThemeTokensForPrompt | null | undefined): string | null => {
  if (!tokens) return null
  const where = tokens.lifeArea ? `around ${tokens.lifeArea}` : null
  const quality = tokens.signTheme ? `a quality of ${tokens.signTheme}` : null
  const parts = [tokens.phaseTone, where, quality].filter((part): part is string => !!part)
  return parts.length > 0 ? `Also in the air today: ${parts.join(', ')}` : null
}
