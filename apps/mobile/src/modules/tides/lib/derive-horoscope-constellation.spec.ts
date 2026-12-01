import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import { deriveHoroscopeConstellation } from './derive-horoscope-constellation'

const horoscopeInsight = (contextJson: Record<string, unknown>): Models.InsightItem =>
  ({
    id: 'h1',
    userId: 'u1',
    moodEntryId: null,
    cadence: 'horoscope',
    source: 'ai',
    locale: 'en',
    title: 'A softer week',
    body: 'The days lean toward tenderness.',
    contextJson,
    createdAt: '2026-08-10T00:00:00.000Z',
    // Test fixtures use deliberately partial digest geometry; the deriver reads it as `unknown`.
  }) as unknown as Models.InsightItem

const WEEK = {
  weekStart: '2026-08-10T00:00:00.000Z',
  weekEnd: '2026-08-17T00:00:00.000Z',
}

describe('[deriveHoroscopeConstellation]', () => {
  it("Given both a lunation and a sun season, should key the card to the lunation's sign", () => {
    const sign = deriveHoroscopeConstellation(
      horoscopeInsight({
        ...WEEK,
        lunation: { kind: 'new', sign: 'scorpio', exactDate: '2026-08-12T00:00:00.000Z' },
        sunSeason: { sign: 'leo' },
      }),
    )

    expect(sign).toBe('scorpio')
  })

  it("Given no lunation, should fall back to the transiting Sun's season", () => {
    const sign = deriveHoroscopeConstellation(
      horoscopeInsight({ ...WEEK, sunSeason: { sign: 'leo' } }),
    )

    expect(sign).toBe('leo')
  })

  it("Given neither a lunation nor a sun season, should key the card to the Sun's sign at the week start", () => {
    expect(deriveHoroscopeConstellation(horoscopeInsight(WEEK))).toBe('leo')
    expect(deriveHoroscopeConstellation(horoscopeInsight({ weekStart: '2026-01-05' }))).toBe('capricorn')
  })

  it('Given no week date at all, should fall back to the default figure', () => {
    expect(deriveHoroscopeConstellation(horoscopeInsight({}))).toBe('default')
    expect(deriveHoroscopeConstellation(null)).toBe('default')
  })

  it('Given the server sends a capitalised sign, should read it case-insensitively', () => {
    const sign = deriveHoroscopeConstellation(
      horoscopeInsight({ ...WEEK, lunation: { sign: 'Pisces' } }),
    )

    expect(sign).toBe('pisces')
  })

  it("THE BAN: given a context carrying both the week's sky and the user's natal chart, should return the sky's sign and never the user's — the card leaves the device (CLAUDE.md: the user's chart is never on a shared artifact)", () => {
    const sign = deriveHoroscopeConstellation(
      horoscopeInsight({
        ...WEEK,
        lunation: { sign: 'Pisces' },
        sunSeason: { sign: 'leo' },
        natal: { sunSign: 'Leo', moonSign: 'Aries' },
        transits: [
          {
            transitPlanet: 'venus',
            aspectType: 'trine',
            natalTarget: { kind: 'planet', key: 'sun' },
          },
        ],
      }),
    )

    expect(sign).toBe('pisces')
  })

  it('THE BAN: given a transit-headline week with no lunation and no sun season, should key to the Sun sign of the week rather than deriving a sign from natalTarget', () => {
    const sign = deriveHoroscopeConstellation(
      horoscopeInsight({
        ...WEEK,
        transits: [
          {
            transitPlanet: 'saturn',
            aspectType: 'square',
            natalTarget: { kind: 'planet', key: 'moon' },
            sign: 'aquarius',
          },
        ],
        natal: { sunSign: 'Pisces' },
      }),
    )

    expect(sign).toBe('leo')
  })
})
