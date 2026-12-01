import { describe, expect, it } from 'vitest'
import { Models } from '@tides/models'
import type { TranslateFn } from '../../language'
import { deriveHoroscopeSigil } from './derive-horoscope-sigil'

const t = ((key: string) => key) as unknown as TranslateFn

const horoscopeInsight = (
  contextJson: Record<string, unknown>,
): Models.InsightItem =>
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
    createdAt: '2026-07-06T00:00:00.000Z',
    // Test fixtures use deliberately partial digest geometry; the deriver reads it as `unknown`.
  }) as unknown as Models.InsightItem

const WEEK = {
  weekStart: '2026-07-06T00:00:00.000Z',
  weekEnd: '2026-07-13T00:00:00.000Z',
}
const WEEK_WINDOW_LINE = 'Jul 6 – 13'

const unrecognisableTransit = (exactDate: string) => ({
  transitPlanet: 'chiron',
  natalTarget: { kind: 'planet', key: 'chiron' },
  aspectType: 'quintile',
  exactDate,
})

describe('[deriveHoroscopeSigil]', () => {
  it('Given a headline lunation, should date the lunation rather than the transit', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: {
          kind: 'full',
          isEclipse: false,
          sign: 'Capricorn',
          exactDate: '2026-07-09T00:00:00.000Z',
          isHeadline: true,
        },
        transits: [
          {
            transitPlanet: 'venus',
            natalTarget: { kind: 'planet', key: 'moon' },
            aspectType: 'trine',
            exactDate: '2026-07-11T00:00:00.000Z',
          },
        ],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe('Jul 9')
  })

  it('Given no headline lunation but a top transit, should date the transit', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: null,
        transits: [
          {
            transitPlanet: 'venus',
            natalTarget: { kind: 'planet', key: 'moon' },
            aspectType: 'trine',
            exactDate: '2026-07-09T00:00:00.000Z',
          },
        ],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe('Jul 9')
  })

  it('Given a transit with no exact date, should fall back to the week window', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        transits: [
          {
            transitPlanet: 'mars',
            natalTarget: { kind: 'angle', key: 'asc' },
            aspectType: 'square',
          },
        ],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe(WEEK_WINDOW_LINE)
  })

  it('Given a transit whose only recognisable body is the natal target, should still produce a sigil', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        transits: [
          {
            transitPlanet: 'chiron',
            natalTarget: { kind: 'planet', key: 'sun' },
            aspectType: 'quintile',
          },
        ],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe(WEEK_WINDOW_LINE)
  })

  it('Given a non-headline lunation and no transits, should fall back to the lunation', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: {
          kind: 'new',
          isEclipse: false,
          sign: 'Leo',
          exactDate: '2026-07-08T00:00:00.000Z',
          isHeadline: false,
        },
        transits: [],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe('Jul 8')
  })

  it('Given only a sun season (minimal tier), should date the week window', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: null,
        transits: [],
        sunSeason: { sign: 'Cancer' },
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe(WEEK_WINDOW_LINE)
  })

  it('Given an empty context, should produce no sigil', () => {
    expect(deriveHoroscopeSigil(horoscopeInsight({}), 'en', t, 'UTC')).toBeNull()
  })

  it('Given a transit whose bodies are all unrecognisable, should degrade to null', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        transits: [unrecognisableTransit('2026-07-09T00:00:00.000Z')],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil).toBeNull()
  })

  it('Given an unrecognisable top transit but a non-headline lunation present, should fall through to the lunation', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: {
          kind: 'new',
          isEclipse: false,
          sign: 'Leo',
          exactDate: '2026-07-08T00:00:00.000Z',
          isHeadline: false,
        },
        transits: [unrecognisableTransit('2026-07-11T00:00:00.000Z')],
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe('Jul 8')
  })

  it('Given an unrecognisable top transit and only a sun season present, should fall through to the sun season', () => {
    const sigil = deriveHoroscopeSigil(
      horoscopeInsight({
        ...WEEK,
        lunation: null,
        transits: [unrecognisableTransit('2026-07-11T00:00:00.000Z')],
        sunSeason: { sign: 'Cancer' },
      }),
      'en',
      t,
      'UTC',
    )
    expect(sigil?.dateLine).toBe(WEEK_WINDOW_LINE)
  })
})
