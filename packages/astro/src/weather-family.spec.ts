import { describe, expect, it } from 'vitest'
import { weatherFamily } from './weather-family'

describe('[weatherFamily]', () => {
  it('Given clear/mainly-clear codes, should return clear', () => {
    expect(weatherFamily(0)).toBe('clear')
    expect(weatherFamily(1)).toBe('clear')
  })

  it('Given partly-cloudy and overcast, should merge to cloud', () => {
    expect(weatherFamily(2)).toBe('cloud')
    expect(weatherFamily(3)).toBe('cloud')
  })

  it('Given fog codes, should return fog', () => {
    expect(weatherFamily(45)).toBe('fog')
    expect(weatherFamily(48)).toBe('fog')
  })

  it('Given drizzle, rain, and showers, should return rain', () => {
    expect(weatherFamily(51)).toBe('rain')
    expect(weatherFamily(63)).toBe('rain')
    expect(weatherFamily(82)).toBe('rain')
  })

  it('Given snow codes, should return snow', () => {
    expect(weatherFamily(71)).toBe('snow')
    expect(weatherFamily(85)).toBe('snow')
    expect(weatherFamily(86)).toBe('snow')
  })

  it('Given thunderstorm codes, should return storm', () => {
    expect(weatherFamily(95)).toBe('storm')
    expect(weatherFamily(99)).toBe('storm')
  })

  it('Given null, undefined, or an unmapped code, should return null', () => {
    expect(weatherFamily(null)).toBeNull()
    expect(weatherFamily(undefined)).toBeNull()
    expect(weatherFamily(4)).toBeNull()
  })
})
