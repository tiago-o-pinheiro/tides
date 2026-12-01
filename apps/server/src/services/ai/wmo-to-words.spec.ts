import { describe, expect, it } from 'vitest'
import { translate } from '@tides/translations'
import { wmoCategory, wmoConditionKey, wmoToWords } from './wmo-to-words'

describe('[wmoToWords]', () => {
  it.each([
    [0, 'clear'],
    [1, 'clear'],
    [2, 'partly cloudy'],
    [3, 'cloudy'],
    [45, 'foggy'],
    [48, 'foggy'],
    [51, 'light drizzle'],
    [55, 'drizzle'],
    [57, 'freezing drizzle'],
    [61, 'light rain'],
    [63, 'rain'],
    [65, 'heavy rain'],
    [67, 'freezing rain'],
    [71, 'light snow'],
    [75, 'heavy snow'],
    [77, 'snow grains'],
    [80, 'light showers'],
    [82, 'heavy showers'],
    [95, 'storm'],
    [99, 'thunderstorm with hail'],
  ])('Given WMO code %i, should decode to "%s"', (code, words) => {
    expect(wmoToWords(code)).toBe(words)
  })

  it('Given the existing coarse weather keys, should reuse them rather than add a parallel word', () => {
    expect(wmoConditionKey(0)).toBe('weather.clear')
    expect(wmoConditionKey(3)).toBe('weather.cloudy')
    expect(wmoConditionKey(45)).toBe('weather.fog')
    expect(wmoConditionKey(63)).toBe('weather.rain')
    expect(wmoConditionKey(73)).toBe('weather.snow')
    expect(wmoConditionKey(95)).toBe('weather.storm')
  })

  it.each(['es', 'pt-br'] as const)('Given %s, every condition key should resolve to a non-English word', (locale) => {
    for (const code of [0, 2, 3, 45, 51, 61, 63, 65, 71, 73, 80, 95, 99]) {
      const key = wmoConditionKey(code)
      expect(key).not.toBeNull()
      expect(translate({ id: key! }, locale)).not.toBe(translate({ id: key! }, 'en'))
    }
  })

  it('Given null or an unknown code, should return null rather than a raw number', () => {
    expect(wmoToWords(null)).toBeNull()
    expect(wmoToWords(42)).toBeNull()
  })

  it('Given every decoded code, should never leak a digit into the words', () => {
    for (const code of [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99]) {
      expect(wmoToWords(code)).not.toMatch(/\d/)
    }
  })
})

describe('[wmoCategory]', () => {
  it.each([
    [0, 'clear'],
    [1, 'clear'],
    [2, 'cloud'],
    [3, 'cloud'],
    [45, 'cloud'],
    [48, 'cloud'],
    [51, 'rain'],
    [61, 'rain'],
    [82, 'rain'],
    [95, 'rain'],
    [71, 'snow'],
    [86, 'snow'],
  ])('Given WMO code %i, should fold into the "%s" category', (code, category) => {
    expect(wmoCategory(code)).toBe(category)
  })

  it('Given null or an unknown code, should return null', () => {
    expect(wmoCategory(null)).toBeNull()
    expect(wmoCategory(42)).toBeNull()
  })
})
