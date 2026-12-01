import { describe, expect, it } from 'vitest'
import type { TranslationKey } from '@tides/translations'
import { selectContactDate } from './select-contact-date'
import type { SkyContact } from './select-sky-contact'

const t = (key: TranslationKey, replace?: Record<string, string>): string =>
  replace === undefined
    ? key
    : `${key}:${Object.values(replace).join(',')}`

const NOW = new Date('2026-09-09T12:00:00.000Z')

const passage = (windowEnd: string | null): SkyContact => ({
  family: 'inner-planet-in-sign',
  planet: 'mercury',
  sign: 'virgo',
  windowEnd,
  exactAt: null,
})

const aspect = (exactAt: string | null): SkyContact => ({
  family: 'transit-aspect-to-natal',
  transitPlanet: 'sun',
  aspect: 'conjunction',
  target: { kind: 'angle', key: 'mc' },
  phase: 'applying',
  exactAt,
})

describe('[selectContactDate] a passage names the day it ends', () => {
  it('Given a window that closes inside the month, should name its last day', () => {
    expect(selectContactDate(passage('2026-09-21T04:00:00.000Z'), NOW, t)).toBe(
      'notice.sky.date.until:21',
    )
  })

  it('Given a window that closes further out than a month, should name the month rather than a bare numeral', () => {
    const end = new Date('2026-11-02T04:00:00.000Z')

    expect(selectContactDate(passage(end.toISOString()), NOW, t)).toBe(
      `notice.sky.date.until.far:${end.getDate()},you.natal.sky.month.${end.getMonth()}`,
    )
  })

  it('Given a window that closes further out than a year, should carry no date rather than an ambiguous month', () => {
    expect(selectContactDate(passage('2027-11-02T04:00:00.000Z'), NOW, t)).toBeNull()
  })

  it('Given a window that has already closed, should carry no date', () => {
    expect(selectContactDate(passage('2026-09-01T04:00:00.000Z'), NOW, t)).toBeNull()
  })

  it('Given no window on the wire, should carry no date rather than throw', () => {
    expect(selectContactDate(passage(null), NOW, t)).toBeNull()
    expect(selectContactDate(passage('not-a-date'), NOW, t)).toBeNull()
  })
})

describe('[selectContactDate] an exact contact names the day it falls on', () => {
  it('Given an instant inside the week, should name the weekday and its day numeral', () => {
    expect(selectContactDate(aspect('2026-09-12T09:00:00.000Z'), NOW, t)).toBe(
      'journey.date.weekday.long.6 12',
    )
  })

  it('Given no instant at all, should carry no date', () => {
    expect(selectContactDate(aspect(null), NOW, t)).toBeNull()
  })
})
