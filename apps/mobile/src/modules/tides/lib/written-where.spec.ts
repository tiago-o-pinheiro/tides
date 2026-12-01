import { describe, expect, it } from 'vitest'
import { PLACE_LABEL_MAX_LENGTH } from '@tides/models'
import { writtenWhereOf } from './written-where'

const SAO_PAULO_ANCHOR = { weatherLat: -23.5505, weatherLng: -46.6333, weatherFixAgeMs: 2_000 }
const LIVE_SAO_PAULO = { label: 'São Paulo', source: 'live', freshness: 'fresh' } as const

describe('[writtenWhereOf]', () => {
  it('Given a live fix at dusk with a named city, should name the dusk and the city', () => {
    expect(writtenWhereOf(SAO_PAULO_ANCHOR, LIVE_SAO_PAULO, '2026-06-21T20:00:00.000Z')).toEqual({
      lightBucket: 'dusk',
      placeLabel: 'São Paulo',
    })
  })

  it('Given the place came from the saved profile, should name the light but not a city', () => {
    expect(
      writtenWhereOf(
        SAO_PAULO_ANCHOR,
        { label: 'Campinas', source: 'saved', freshness: 'stale' },
        '2026-06-21T20:00:00.000Z',
      ),
    ).toEqual({ lightBucket: 'dusk' })
  })

  it('Given the fix could not be named, should name the light alone', () => {
    expect(writtenWhereOf(SAO_PAULO_ANCHOR, null, '2026-06-21T20:00:00.000Z')).toEqual({
      lightBucket: 'dusk',
    })
  })

  it('Given a capture instant that is not a date, should claim no light', () => {
    expect(writtenWhereOf(SAO_PAULO_ANCHOR, LIVE_SAO_PAULO, 'not-a-date')).toEqual({
      placeLabel: 'São Paulo',
    })
  })

  it('Given a city name longer than the wire allows, should clip it rather than lose the entry', () => {
    const longName = 'Vila '.repeat(40)
    const result = writtenWhereOf(
      SAO_PAULO_ANCHOR,
      { label: longName, source: 'live', freshness: 'fresh' },
      '2026-06-21T20:00:00.000Z',
    )

    expect(result.placeLabel?.length).toBeLessThanOrEqual(PLACE_LABEL_MAX_LENGTH)
    expect(result.placeLabel?.endsWith(' ')).toBe(false)
  })

  it('Given a blank city name, should claim no city', () => {
    expect(
      writtenWhereOf(
        SAO_PAULO_ANCHOR,
        { label: '   ', source: 'live', freshness: 'fresh' },
        '2026-06-21T20:00:00.000Z',
      ),
    ).toEqual({ lightBucket: 'dusk' })
  })
})
