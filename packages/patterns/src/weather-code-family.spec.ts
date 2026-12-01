import { describe, expect, it } from 'vitest'
import { weatherCodeFamily } from './weather-code-family'

describe('[weatherCodeFamily]', () => {
  it('Given WMO codes, should collapse them into the six families', () => {
    expect(weatherCodeFamily(0)).toBe('clear')
    expect(weatherCodeFamily(1)).toBe('clear')
    expect(weatherCodeFamily(2)).toBe('cloud')
    expect(weatherCodeFamily(3)).toBe('cloud')
    expect(weatherCodeFamily(45)).toBe('fog')
    expect(weatherCodeFamily(48)).toBe('fog')
    expect(weatherCodeFamily(51)).toBe('rain')
    expect(weatherCodeFamily(63)).toBe('rain')
    expect(weatherCodeFamily(82)).toBe('rain')
    expect(weatherCodeFamily(71)).toBe('snow')
    expect(weatherCodeFamily(86)).toBe('snow')
    expect(weatherCodeFamily(95)).toBe('thunder')
    expect(weatherCodeFamily(99)).toBe('thunder')
  })

  it('Given an unknown code, should return null', () => {
    expect(weatherCodeFamily(42)).toBeNull()
    expect(weatherCodeFamily(-1)).toBeNull()
  })
})
