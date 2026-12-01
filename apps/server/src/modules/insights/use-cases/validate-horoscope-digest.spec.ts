import { describe, it, expect } from 'vitest'
import { validateHoroscopeDigest } from './validate-horoscope-digest'

const validDigest = (): Record<string, unknown> => ({
  tier: 'full',
  weekStart: '2026-07-06T00:00:00.000Z',
  weekEnd: '2026-07-13T00:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [
    {
      transitPlanet: 'venus',
      natalTarget: { kind: 'planet', key: 'moon' },
      aspectType: 'trine',
      phase: 'applying',
      peaksThisWeek: true,
      exactDate: '2026-07-09T12:00:00.000Z',
      tightness: 0.5,
      house: 5,
      themeToken: 'softening-feeling',
    },
  ],
  lunation: {
    kind: 'new',
    isEclipse: false,
    sign: 'Cancer',
    exactDate: '2026-07-08T00:00:00.000Z',
    isHeadline: false,
  },
  mercuryStation: null,
  cuspUncertainBodies: [],
})

describe('[validateHoroscopeDigest]', () => {
  it('Given a well-formed full-tier digest, should pass', () => {
    expect(validateHoroscopeDigest(validDigest())).toEqual({ ok: true })
  })

  it('Given a non-object, should fail', () => {
    expect(validateHoroscopeDigest('nope').ok).toBe(false)
    expect(validateHoroscopeDigest(null).ok).toBe(false)
  })

  it('Given more than five transits, should fail the hard cap', () => {
    const digest = validDigest()
    const one = (digest['transits'] as unknown[])[0]
    digest['transits'] = [one, one, one, one, one, one]
    const result = validateHoroscopeDigest(digest)
    expect(result.ok).toBe(false)
  })

  it('Given an unknown transit planet, should fail the enum check', () => {
    const digest = validDigest()
    ;(digest['transits'] as Record<string, unknown>[])[0]!['transitPlanet'] = 'nibiru'
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given an exactDate outside the week window, should fail the bounds check', () => {
    const digest = validDigest()
    ;(digest['transits'] as Record<string, unknown>[])[0]!['exactDate'] =
      '2026-08-01T00:00:00.000Z'
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given the minimal tier carrying transits, should fail the tier rule', () => {
    const digest = validDigest()
    digest['tier'] = 'minimal'
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given the half tier targeting an angle, should fail the tier rule', () => {
    const digest = validDigest()
    digest['tier'] = 'half'
    const transit = (digest['transits'] as Record<string, unknown>[])[0]!
    transit['natalTarget'] = { kind: 'angle', key: 'asc' }
    delete transit['house']
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given a lunation hit orb beyond 3 degrees, should fail', () => {
    const digest = validDigest()
    ;(digest['lunation'] as Record<string, unknown>)['hitsNatal'] = {
      target: 'moon',
      orb: 5,
    }
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given a transit whose transitPlanet is the Moon, should reject it (the Moon is never a transit planet)', () => {
    const digest = validDigest()
    ;(digest['transits'] as Record<string, unknown>[])[0]!['transitPlanet'] = 'moon'
    expect(validateHoroscopeDigest(digest).ok).toBe(false)
  })

  it('Given a transit tightness at the weekly 3° orb, should pass, but beyond it should fail', () => {
    const atBound = validDigest()
    ;(atBound['transits'] as Record<string, unknown>[])[0]!['tightness'] = 3
    expect(validateHoroscopeDigest(atBound).ok).toBe(true)

    const beyond = validDigest()
    ;(beyond['transits'] as Record<string, unknown>[])[0]!['tightness'] = 4
    expect(validateHoroscopeDigest(beyond).ok).toBe(false)
  })

  it('Given an authoritative full tier, should accept a well-formed full digest', () => {
    expect(validateHoroscopeDigest(validDigest(), 'full')).toEqual({ ok: true })
  })

  it('Given an authoritative half tier and a digest declaring full with houses, should reject the over-claim', () => {
    const result = validateHoroscopeDigest(validDigest(), 'half')
    expect(result.ok).toBe(false)
  })

  it('Given an authoritative half tier and an honest half digest, should accept it', () => {
    const digest = validDigest()
    digest['tier'] = 'half'
    delete (digest['transits'] as Record<string, unknown>[])[0]!['house']
    expect(validateHoroscopeDigest(digest, 'half')).toEqual({ ok: true })
  })

  it('Given an authoritative full tier but a digest under-claiming half while carrying an angle target, should reject the smuggled field', () => {
    const digest = validDigest()
    digest['tier'] = 'half'
    const transit = (digest['transits'] as Record<string, unknown>[])[0]!
    transit['natalTarget'] = { kind: 'angle', key: 'asc' }
    delete transit['house']
    expect(validateHoroscopeDigest(digest, 'full').ok).toBe(false)
  })

  it('Given an authoritative full tier but a digest under-claiming half while carrying a house field, should reject the smuggled field', () => {
    const digest = validDigest()
    digest['tier'] = 'half'
    expect(validateHoroscopeDigest(digest, 'full').ok).toBe(false)
  })

  it('Given an authoritative full tier but a digest under-claiming minimal while carrying transits, should reject them', () => {
    const digest = validDigest()
    digest['tier'] = 'minimal'
    expect(validateHoroscopeDigest(digest, 'full').ok).toBe(false)
  })

  it('Given an authoritative minimal tier and a lunation hit on an angle, should reject it', () => {
    const digest = validDigest()
    digest['tier'] = 'minimal'
    digest['transits'] = []
    ;(digest['lunation'] as Record<string, unknown>)['hitsNatal'] = { target: 'mc', orb: 1 }
    expect(validateHoroscopeDigest(digest, 'minimal').ok).toBe(false)
  })
})
