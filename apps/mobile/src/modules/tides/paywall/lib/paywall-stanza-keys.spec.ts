import { describe, expect, it } from 'vitest'
import { paywallStanzaKeys } from './paywall-stanza-keys'

describe('[paywallStanzaKeys]', () => {
  it('Given the astrology layer is on, should omit the retired natal-story promise', () => {
    expect(paywallStanzaKeys(true)).toEqual([
      'paywall.stanza.1',
      'paywall.stanza.2',
      'paywall.stanza.4',
      'paywall.stanza.5',
    ])
  })

  it('Given the astrology layer is off, should return the dedicated non-astrology stanza', () => {
    expect(paywallStanzaKeys(false)).toEqual([
      'paywall.stanza.layerOff.1',
      'paywall.stanza.layerOff.2',
      'paywall.stanza.layerOff.3',
    ])
  })
})
