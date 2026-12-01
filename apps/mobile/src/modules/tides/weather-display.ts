
import type { WeatherGlyphKey } from '@tides/ui'

export type WeatherDisplayKey = WeatherGlyphKey

export const weatherDisplayKey = (
  code: number | null,
): WeatherDisplayKey | null => {
  if (code === null) return null
  if (code === 0 || code === 1) return 'weather.clear'
  if (code === 2) return 'weather.partly-cloudy'
  if (code === 3) return 'weather.cloudy'
  if (code === 45 || code === 48) return 'weather.fog'
  if (code >= 51 && code <= 67) return 'weather.rain'
  if (code >= 71 && code <= 77) return 'weather.snow'
  if (code >= 80 && code <= 82) return 'weather.rain'
  if (code >= 85 && code <= 86) return 'weather.snow'
  if (code >= 95 && code <= 99) return 'weather.storm'
  return null
}
