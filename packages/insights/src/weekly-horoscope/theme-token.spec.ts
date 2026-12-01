import { afterEach, describe, expect, it, vi } from 'vitest'
import { aspectClass, themeToken } from './theme-token'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('[weekly-horoscope themeToken] aspectClass', () => {
  it('Given each aspect, should map to its harmonic quality', () => {
    expect(aspectClass('conjunction')).toBe('neutral')
    expect(aspectClass('sextile')).toBe('harmonious')
    expect(aspectClass('trine')).toBe('harmonious')
    expect(aspectClass('square')).toBe('frictional')
    expect(aspectClass('opposition')).toBe('frictional')
  })
})

describe('[weekly-horoscope themeToken] composition', () => {
  it('Given seed-table combinations, should compose flavor-domain verbatim', () => {
    expect(themeToken('venus', { kind: 'angle', key: 'asc' }, 'trine')).toBe('tender-visibility')
    expect(themeToken('mercury', { kind: 'planet', key: 'mercury' }, 'square')).toBe('friction-speech')
    expect(themeToken('saturn', { kind: 'planet', key: 'venus' }, 'sextile')).toBe('steadying-values')
    expect(themeToken('saturn', { kind: 'planet', key: 'sun' }, 'square')).toBe('pressuring-vitality')
    expect(themeToken('sun', { kind: 'planet', key: 'sun' }, 'conjunction')).toBe('lit-vitality')
    expect(themeToken('pluto', { kind: 'planet', key: 'moon' }, 'opposition')).toBe('compelling-feeling')
    expect(themeToken('mars', { kind: 'planet', key: 'venus' }, 'trine')).toBe('activating-values')
  })

  it('Given a natal outer-planet target, should collapse the domain to undercurrent', () => {
    expect(themeToken('mars', { kind: 'planet', key: 'neptune' }, 'square')).toBe('friction-undercurrent')
  })

  it('Given angle targets, should use the angle domain nouns', () => {
    expect(themeToken('mars', { kind: 'angle', key: 'mc' }, 'sextile')).toBe('activating-vocation')
    expect(themeToken('venus', { kind: 'angle', key: 'dsc' }, 'trine')).toBe('tender-partnership')
    expect(themeToken('sun', { kind: 'angle', key: 'ic' }, 'conjunction')).toBe('lit-roots')
  })
})

describe('[weekly-horoscope themeToken] fallback', () => {
  it('Given an unmapped flavor (transiting Moon), should degrade to shifting-shift and warn', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const token = themeToken('moon', { kind: 'planet', key: 'sun' }, 'conjunction')
    expect(token).toBe('shifting-shift')
    expect(warn).toHaveBeenCalledOnce()
  })
})
