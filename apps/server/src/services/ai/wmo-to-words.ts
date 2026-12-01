import { weatherCodeFamily } from '@tides/patterns'
import { translate, type TranslationKey } from '@tides/translations'

export type SkyConditionCategory = 'clear' | 'cloud' | 'rain' | 'snow'

const CONDITION_KEY_BY_CODE: Record<number, TranslationKey> = {
  0: 'weather.clear',
  1: 'weather.clear',
  2: 'weather.partly-cloudy',
  3: 'weather.cloudy',
  45: 'weather.fog',
  48: 'weather.fog',
  51: 'sky.condition.drizzle-light',
  53: 'sky.condition.drizzle-light',
  55: 'sky.condition.drizzle',
  56: 'sky.condition.drizzle-freezing',
  57: 'sky.condition.drizzle-freezing',
  61: 'sky.condition.rain-light',
  63: 'weather.rain',
  65: 'sky.condition.rain-heavy',
  66: 'sky.condition.rain-freezing',
  67: 'sky.condition.rain-freezing',
  71: 'sky.condition.snow-light',
  73: 'weather.snow',
  75: 'sky.condition.snow-heavy',
  77: 'sky.condition.snow-grains',
  80: 'sky.condition.showers-light',
  81: 'sky.condition.showers',
  82: 'sky.condition.showers-heavy',
  85: 'sky.condition.snow-showers-light',
  86: 'sky.condition.snow-showers',
  95: 'weather.storm',
  96: 'sky.condition.storm-hail',
  99: 'sky.condition.storm-hail',
}

export const wmoConditionKey = (weatherCode: number | null): TranslationKey | null =>
  weatherCode === null ? null : (CONDITION_KEY_BY_CODE[weatherCode] ?? null)

export const wmoToWords = (weatherCode: number | null): string | null => {
  const key = wmoConditionKey(weatherCode)
  return key ? translate({ id: key }, 'en') : null
}

export const wmoCategory = (weatherCode: number | null): SkyConditionCategory | null => {
  if (weatherCode === null) return null
  const family = weatherCodeFamily(weatherCode)
  switch (family) {
    case 'clear':
      return 'clear'
    case 'cloud':
    case 'fog':
      return 'cloud'
    case 'rain':
    case 'thunder':
      return 'rain'
    case 'snow':
      return 'snow'
    default:
      return null
  }
}
