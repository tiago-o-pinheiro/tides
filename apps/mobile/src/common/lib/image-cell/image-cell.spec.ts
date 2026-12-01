import { afterEach, describe, expect, it } from 'vitest'
import { MOOD_WORD_COLOR_IDX } from '../../../modules/tides/tides.layout'
import { bandOfHour, barStyleOverBand, captureHourOf, cellKey, pickImageCell } from './image-cell'
import type { ImageWord } from './image-cell.types'

const WORDS_IN_DIAL_ORDER: readonly ImageWord[] = ['radiante', 'agusto', 'bien', 'inquieto', 'triste']

describe('bandOfHour', () => {
  it.each([
    [5, 'noche'],
    [6, 'dia'],
    [13, 'dia'],
    [14, 'tarde'],
    [20, 'tarde'],
    [21, 'noche'],
    [23, 'noche'],
    [0, 'noche'],
  ] as const)('Given hour %i, should give %s', (hour, band) => {
    expect(bandOfHour(hour)).toBe(band)
  })

  it.each([[Number.NaN], [7.5], [-1], [24], [Number.POSITIVE_INFINITY]])(
    'Given the invalid hour %s, should give noche',
    (hour) => {
      expect(bandOfHour(hour)).toBe('noche')
    },
  )
})

describe('pickImageCell', () => {
  it('Given each dial word, should map its colour index back to that word', () => {
    WORDS_IN_DIAL_ORDER.forEach((word, position) => {
      const colorIdx = MOOD_WORD_COLOR_IDX[position] ?? null
      expect(pickImageCell({ hour: 10, colorIdx }).word).toBe(word)
    })
  })

  it.each([[null], [5], [-1], [1.5]])('Given colorIdx %s, should give sinpalabra', (colorIdx) => {
    expect(pickImageCell({ hour: 10, colorIdx }).word).toBe('sinpalabra')
  })

  it('Given an hour and a colour index, should combine band and word', () => {
    expect(pickImageCell({ hour: 15, colorIdx: 1 })).toEqual({ band: 'tarde', word: 'triste' })
  })
})

describe('captureHourOf', () => {
  const originalZone = process.env.TZ

  afterEach(() => {
    if (originalZone === undefined) delete process.env.TZ
    else process.env.TZ = originalZone
  })

  it('Given a stored capture hour, should use it over the instant', () => {
    expect(captureHourOf('2026-11-03T08:40:00.000Z', 22)).toBe(22)
  })

  it('Given no capture hour, should fall back to the device local hour of the instant', () => {
    const instant = new Date(2026, 10, 3, 21, 40).toISOString()

    expect(captureHourOf(instant)).toBe(21)
    expect(captureHourOf(instant, null)).toBe(21)
  })

  it.each([[24], [-1], [7.5], [Number.NaN]])('Given the invalid stored hour %s, should fall back to the device local hour', (hour) => {
    expect(captureHourOf(new Date(2026, 10, 3, 8, 40).toISOString(), hour)).toBe(8)
  })

  it('Given an invalid instant and no hour, should give null', () => {
    expect(captureHourOf('not a date')).toBeNull()
  })

  it.each(['Asia/Tokyo', 'America/Los_Angeles'])(
    'Given the device zone %s, should keep a stored hour unchanged and follow the device for an entry without one',
    (zone) => {
      process.env.TZ = zone
      const instant = new Date(2026, 10, 3, 21, 40).toISOString()
      expect(captureHourOf('2026-11-03T08:40:00.000Z', 22)).toBe(22)
      expect(captureHourOf(instant)).toBe(21)
    },
  )
})

describe('cellKey', () => {
  it('Given a cell, should join band and word', () => {
    expect(cellKey({ band: 'dia', word: 'sinpalabra' })).toBe('dia/sinpalabra')
  })
})

describe('barStyleOverBand', () => {
  it('Given each band, should light the bar only at night', () => {
    expect(barStyleOverBand('dia')).toBe('dark-content')
    expect(barStyleOverBand('tarde')).toBe('dark-content')
    expect(barStyleOverBand('noche')).toBe('light-content')
  })
})
