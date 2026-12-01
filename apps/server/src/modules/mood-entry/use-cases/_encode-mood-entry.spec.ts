import { FormatRegistry } from '@sinclair/typebox'
import type { MoodEntry as PrismaMoodEntry } from '@prisma/client'
import { describe, it, expect } from 'vitest'
import { encodeMoodEntry } from './_encode-mood-entry'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const rowWith = (safetyFlag: boolean): PrismaMoodEntry => ({
  id: 'entry-1',
  userId: 'user-1',
  intensity: 3,
  moodSlot: null,
  descriptor: 'steady',
  reflection: 'a calm day',
  capturedAt: new Date('2026-07-01T12:03:00.000Z'),
  moonPhase: null,
  moonSign: null,
  astroSnapshot: null,
  localDayKey: '2026-07-01',
  lightBucket: null,
  placeLabel: null,
  placeLat: null,
  placeLng: null,
  firstWordsReadingAt: null,
  safetyFlag,
  createdAt: new Date('2026-07-01T12:03:05.000Z'),
  updatedAt: new Date('2026-07-01T12:03:05.000Z'),
})

describe('[encodeMoodEntry]', () => {
  it('Given a row with safetyFlag true, should emit safetyFlag true on the wire shape', () => {
    const result = encodeMoodEntry(rowWith(true))

    expect(result.safetyFlag).toBe(true)
  })

  it('Given a row with safetyFlag false, should omit the safetyFlag key entirely', () => {
    const result = encodeMoodEntry(rowWith(false))

    expect('safetyFlag' in result).toBe(false)
  })
})

const SHIPPED_1_1_KEYS = [
  'capturedAt',
  'createdAt',
  'descriptor',
  'id',
  'intensity',
  'moodSlot',
  'moonPhase',
  'moonSign',
  'reflection',
  'updatedAt',
  'userId',
  'weather',
]

describe('[encodeMoodEntry] the 1.1 wire contract only gains fields', () => {
  it('Given a row written before the light and place existed, should emit exactly the keys a 1.1 client reads', () => {
    expect(Object.keys(encodeMoodEntry(rowWith(false))).sort()).toEqual(SHIPPED_1_1_KEYS)
  })

  it('Given a row with a light and a place, should keep every 1.1 key and add only the new ones', () => {
    const result = encodeMoodEntry({
      ...rowWith(false),
      lightBucket: 'dusk',
      placeLabel: 'London',
      placeLat: 51.51,
      placeLng: -0.13,
    })

    expect(Object.keys(result).sort()).toEqual(
      [...SHIPPED_1_1_KEYS, 'lightBucket', 'placeLabel', 'placeLat', 'placeLng', 'captureLocalHour'].sort(),
    )
    expect(result).toMatchObject({
      lightBucket: 'dusk',
      placeLabel: 'London',
      placeLat: 51.51,
      placeLng: -0.13,
    })
  })

  it('Given a stored light value no client knows, should omit it rather than fail the whole response', () => {
    const result = encodeMoodEntry({ ...rowWith(false), lightBucket: 'twilight' })

    expect('lightBucket' in result).toBe(false)
  })

  it('Given a city without its coordinates, should omit the place entirely rather than send half of it', () => {
    const result = encodeMoodEntry({ ...rowWith(false), placeLabel: 'London' })

    expect('placeLabel' in result).toBe(false)
    expect('placeLat' in result).toBe(false)
  })

  it('Given a saved place, should work out the hour at capture in that place from the instant', () => {
    const row = { ...rowWith(false), placeLabel: 'Madrid', placeLat: 40.4168, placeLng: -3.7038, capturedAt: new Date('2026-07-01T22:30:00.000Z') }

    expect(encodeMoodEntry(row).captureLocalHour).toBe(0)
  })

  it('Given no saved place, should omit the key so old shapes are unchanged', () => {
    expect('captureLocalHour' in encodeMoodEntry(rowWith(false))).toBe(false)
  })

  it('Given coordinates that fail the zone lookup, should omit the key and still encode', () => {
    const row = { ...rowWith(false), placeLabel: 'Nowhere', placeLat: 123, placeLng: 456 }

    expect('captureLocalHour' in encodeMoodEntry(row)).toBe(false)
  })
})
