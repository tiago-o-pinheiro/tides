import { describe, expect, it } from 'vitest'
import { weatherDisplayKey } from './weather-display'

describe('[weatherDisplayKey]', () => {
  it('Given no weather code, should return null so the glyph is omitted', () => {
    expect(weatherDisplayKey(null)).toBeNull()
  })

  it('Given clear-sky codes, should map to the clear glyph', () => {
    expect(weatherDisplayKey(0)).toBe('weather.clear')
    expect(weatherDisplayKey(1)).toBe('weather.clear')
  })

  it('Given cloud codes, should map to partly-cloudy and cloudy', () => {
    expect(weatherDisplayKey(2)).toBe('weather.partly-cloudy')
    expect(weatherDisplayKey(3)).toBe('weather.cloudy')
  })

  it('Given fog codes, should map to the fog glyph', () => {
    expect(weatherDisplayKey(45)).toBe('weather.fog')
    expect(weatherDisplayKey(48)).toBe('weather.fog')
  })

  it('Given drizzle, rain and rain-shower codes, should map to rain', () => {
    expect(weatherDisplayKey(51)).toBe('weather.rain')
    expect(weatherDisplayKey(65)).toBe('weather.rain')
    expect(weatherDisplayKey(81)).toBe('weather.rain')
  })

  it('Given snow and snow-shower codes, should map to snow', () => {
    expect(weatherDisplayKey(71)).toBe('weather.snow')
    expect(weatherDisplayKey(77)).toBe('weather.snow')
    expect(weatherDisplayKey(86)).toBe('weather.snow')
  })

  it('Given thunderstorm codes, should map to storm', () => {
    expect(weatherDisplayKey(95)).toBe('weather.storm')
    expect(weatherDisplayKey(99)).toBe('weather.storm')
  })

  it('Given an unmapped code, should return null', () => {
    expect(weatherDisplayKey(7)).toBeNull()
  })
})
