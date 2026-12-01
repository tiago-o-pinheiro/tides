export type WeatherFamily = 'clear' | 'cloud' | 'fog' | 'rain' | 'snow' | 'storm'

export const weatherFamily = (code: number | null | undefined): WeatherFamily | null => {
  if (code === null || code === undefined) return null
  if (code === 0 || code === 1) return 'clear'
  if (code === 2 || code === 3) return 'cloud'
  if (code === 45 || code === 48) return 'fog'
  if (code >= 51 && code <= 57) return 'rain'
  if (code >= 61 && code <= 67) return 'rain'
  if (code >= 80 && code <= 82) return 'rain'
  if (code >= 71 && code <= 77) return 'snow'
  if (code === 85 || code === 86) return 'snow'
  if (code === 95 || code === 96 || code === 99) return 'storm'
  return null
}
