export const WEATHER_FAMILIES = ['clear', 'cloud', 'fog', 'rain', 'snow', 'thunder'] as const

export type WeatherFamily = (typeof WEATHER_FAMILIES)[number]

const FAMILY_BY_CODE: Record<number, WeatherFamily> = {
  0: 'clear',
  1: 'clear',
  2: 'cloud',
  3: 'cloud',
  45: 'fog',
  48: 'fog',
  51: 'rain',
  53: 'rain',
  55: 'rain',
  56: 'rain',
  57: 'rain',
  61: 'rain',
  63: 'rain',
  65: 'rain',
  66: 'rain',
  67: 'rain',
  80: 'rain',
  81: 'rain',
  82: 'rain',
  71: 'snow',
  73: 'snow',
  75: 'snow',
  77: 'snow',
  85: 'snow',
  86: 'snow',
  95: 'thunder',
  96: 'thunder',
  99: 'thunder',
}

export const weatherCodeFamily = (weatherCode: number): WeatherFamily | null =>
  FAMILY_BY_CODE[weatherCode] ?? null
