import { describe, expect, it } from 'vitest'

import { horoscopeArtKey } from './horoscope-art-key'

describe('[horoscopeArtKey]', () => {
  it('Given a reading week start, should key the art by that week', () => {
    expect(horoscopeArtKey('2026-11-02')).toBe('cielo-semana-2')
  })

  it('Given no week start, should key the art by the local week of now', () => {
    expect(horoscopeArtKey(null, new Date(2026, 10, 5, 9))).toBe('cielo-semana-2')
    expect(horoscopeArtKey(null, new Date(2026, 10, 9, 9))).toBe('cielo-semana-3')
  })
})
