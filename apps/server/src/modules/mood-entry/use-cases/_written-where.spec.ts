import { describe, expect, it } from 'vitest'
import { LIVE_ANCHOR_MAX_FIX_AGE_MS } from '@tides/models'
import { boundedPlaceCompletion, writtenWhereFields } from './_written-where'

const LONDON = { lat: 51.507351, lng: -0.127758 }

describe('[writtenWhereFields]', () => {
  it('Given a fresh live fix with a city and a light, should keep the city on the 0.03 grid and the light as sent', () => {
    expect(
      writtenWhereFields(LONDON, {
        weatherFixAgeMs: 4_000,
        lightBucket: 'dusk',
        placeLabel: 'London',
      }),
    ).toEqual({ lightBucket: 'dusk', placeLabel: 'London', placeLat: 51.51, placeLng: -0.12 })
  })

  it('Given a 1.1-shaped anchor that names neither a city nor a light, should keep nothing', () => {
    expect(writtenWhereFields(LONDON, { weatherFixAgeMs: 4_000 })).toEqual({})
  })

  it('Given a fix older than the live limit, should keep nothing, because the entry may not have been written there', () => {
    expect(
      writtenWhereFields(LONDON, {
        weatherFixAgeMs: LIVE_ANCHOR_MAX_FIX_AGE_MS + 1,
        lightBucket: 'dark',
        placeLabel: 'London',
      }),
    ).toEqual({})
  })

  it('Given no fix age at all, should keep nothing', () => {
    expect(writtenWhereFields(LONDON, { lightBucket: 'dark', placeLabel: 'London' })).toEqual({})
  })

  it('Given no coordinates, should keep nothing even when a city and a light are sent', () => {
    expect(
      writtenWhereFields(null, { weatherFixAgeMs: 0, lightBucket: 'dawn', placeLabel: 'London' }),
    ).toEqual({})
  })

  it('Given a blank city, should keep the light but no place', () => {
    expect(
      writtenWhereFields(LONDON, { weatherFixAgeMs: 0, lightBucket: 'full-light', placeLabel: '   ' }),
    ).toEqual({ lightBucket: 'full-light' })
  })

  it('Given a city with stray spaces, should store it trimmed', () => {
    expect(writtenWhereFields(LONDON, { weatherFixAgeMs: 0, placeLabel: '  London ' })).toMatchObject({
      placeLabel: 'London',
    })
  })
})

describe('[boundedPlaceCompletion]', () => {
  it('Given a late place at full precision, should snap it to the 0.03 grid', () => {
    expect(
      boundedPlaceCompletion({ placeLabel: ' Barcelona ', placeLat: 41.387412, placeLng: 2.168612 }),
    ).toEqual({ placeLabel: 'Barcelona', placeLat: 41.4, placeLng: 2.16 })
  })

  it('Given a place already on the grid, should keep it unchanged', () => {
    expect(
      boundedPlaceCompletion({ placeLabel: 'Barcelona', placeLat: 41.4, placeLng: 2.16 }),
    ).toEqual({ placeLabel: 'Barcelona', placeLat: 41.4, placeLng: 2.16 })
  })

  it('Given a position at 60N, should snap it on the same grid', () => {
    expect(
      boundedPlaceCompletion({ placeLabel: 'Helsinki', placeLat: 60.1699, placeLng: 24.9384 }),
    ).toEqual({ placeLabel: 'Helsinki', placeLat: 60.18, placeLng: 24.93 })
  })

  it('Given out-of-range coordinates or a blank label, should complete nothing', () => {
    expect(boundedPlaceCompletion({ placeLabel: 'X', placeLat: 91, placeLng: 2 })).toBeNull()
    expect(boundedPlaceCompletion({ placeLabel: ' ', placeLat: 41, placeLng: 2 })).toBeNull()
  })
})
