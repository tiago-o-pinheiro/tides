import { describe, expect, it } from 'vitest'
import { effectiveAstrologyEnabled } from '@tides/astro'
import { astrologyOn } from './astrology-on'

const completeLayerOnUser = {
  astrologyEnabled: true,
  birthDate: '1990-04-12',
  birthTime: '08:30',
  birthPlace: 'Barcelona',
  birthPlaceLat: 41.3874,
  birthPlaceLng: 2.1686,
}

const intentOnlyUser = { ...completeLayerOnUser, birthTime: null }
const switchedOffUser = { ...completeLayerOnUser, astrologyEnabled: false }

describe('[astrologyOn]', () => {
  it('Given a build that carries astrology, should equal the effective layer state', () => {
    for (const user of [completeLayerOnUser, intentOnlyUser, switchedOffUser, null]) {
      const expected = user === null ? false : effectiveAstrologyEnabled(user)
      expect(astrologyOn(user, true)).toBe(expected)
    }
  })

  it('Given a build that does not carry astrology, should stay off for a layer-on user', () => {
    expect(effectiveAstrologyEnabled(completeLayerOnUser)).toBe(true)
    expect(astrologyOn(completeLayerOnUser, false)).toBe(false)
  })

  it('Given no user, should be off whatever the build carries', () => {
    expect(astrologyOn(null, true)).toBe(false)
    expect(astrologyOn(null, false)).toBe(false)
  })

  it('Given a build that does not carry astrology, should not mutate the user it was given', () => {
    const snapshot = JSON.stringify(completeLayerOnUser)
    astrologyOn(completeLayerOnUser, false)
    expect(JSON.stringify(completeLayerOnUser)).toBe(snapshot)
  })
})
