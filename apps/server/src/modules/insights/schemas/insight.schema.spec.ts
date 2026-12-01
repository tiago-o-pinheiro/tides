import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import { GetCurrentInsightQuery, WeeklyHoroscopeDigestInput } from './insight.schema'
import { validateHoroscopeDigest } from '../use-cases/validate-horoscope-digest'

const compileLikeFastify = () => {
  const ajv = new Ajv({
    coerceTypes: true,
    useDefaults: true,
    removeAdditional: true,
    addUsedSchema: false,
    allErrors: false,
  })
  addFormats(ajv)
  return ajv.compile(WeeklyHoroscopeDigestInput)
}

const digestWithTransitExactDate = (exactDate: string | null) => ({
  tier: 'full',
  weekStart: '2026-07-05T22:00:00.000Z',
  weekEnd: '2026-07-12T22:00:00.000Z',
  sunSeason: { sign: 'Cancer' },
  transits: [
    {
      transitPlanet: 'jupiter',
      natalTarget: { kind: 'planet', key: 'moon' },
      aspectType: 'trine',
      phase: 'applying',
      peaksThisWeek: exactDate !== null,
      exactDate,
      tightness: 0.5,
      house: 5,
      themeToken: 'softening-feeling',
    },
  ],
  lunation: null,
  mercuryStation: null,
  cuspUncertainBodies: [],
})

const transitExactDate = (digest: unknown): unknown =>
  (digest as { transits: { exactDate: unknown }[] }).transits[0]!.exactDate

describe('[WeeklyHoroscopeDigestInput] AJV coercion of transit.exactDate', () => {
  it('Given a non-peaking transit with exactDate null, should keep it null through Fastify-style AJV validation (never coerce to "")', () => {
    const validate = compileLikeFastify()
    const digest = digestWithTransitExactDate(null)
    expect(validate(digest)).toBe(true)
    expect(transitExactDate(digest)).toBeNull()
    expect(transitExactDate(digest)).not.toBe('')
  })

  it('Given a peaking transit with an ISO exactDate, should preserve the exact string after AJV validation', () => {
    const validate = compileLikeFastify()
    const digest = digestWithTransitExactDate('2026-07-06T18:00:00.000Z')
    expect(validate(digest)).toBe(true)
    expect(transitExactDate(digest)).toBe('2026-07-06T18:00:00.000Z')
  })

  it('Given the post-AJV digest with a null exactDate, should pass validateHoroscopeDigest as-is', () => {
    const validate = compileLikeFastify()
    const digest = digestWithTransitExactDate(null)
    validate(digest)
    expect(validateHoroscopeDigest(digest, 'full')).toEqual({ ok: true })
  })
})

describe('[GetCurrentInsightQuery] pattern cadences are server-internal, never requestable via /insights/current', () => {
  const compile = () => {
    const ajv = new Ajv({ coerceTypes: true, allErrors: false })
    addFormats(ajv)
    return ajv.compile(GetCurrentInsightQuery)
  }

  it.each(['daily', 'weekly', 'horoscope', 'natal-story'])(
    'Given cadence=%s, should validate',
    (cadence) => {
      expect(compile()({ cadence })).toBe(true)
    },
  )

  it.each(['pattern', 'pattern-eval'])(
    'Given cadence=%s, should fail validation so it can never be requested through /insights/current',
    (cadence) => {
      expect(compile()({ cadence })).toBe(false)
    },
  )
})
