import { describe, expect, it } from 'vitest'
import { buildWeeklySkySnapshot } from './build-weekly-sky-snapshot'

const SPEC_TIMEOUT_MS = 60_000

describe('buildWeeklySkySnapshot', () => {
  it(
    'Given the week of the 2026-07-29 full moon, should report a non-eclipse full moon in Aquarius',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-07-27')

      expect(snapshot).toEqual({
        weekKey: '2026-07-27',
        sunSign: 'Leo',
        sunElement: 'fire',
        sunIngress: null,
        lunation: { event: 'full-moon', sign: 'Aquarius', isEclipse: false },
        aspect: { a: 'mars', b: 'venus', type: 'square', family: 'tension' },
        station: null,
      })
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week of the 2026-08-12 total solar eclipse, should report a new moon in Leo flagged as eclipse',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-08-10')

      expect(snapshot.lunation).toEqual({
        event: 'new-moon',
        sign: 'Leo',
        isEclipse: true,
      })
      expect(snapshot.sunSign).toBe('Leo')
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week of the 2026-03-03 total lunar eclipse, should report a full moon in Virgo flagged as eclipse',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-03-02')

      expect(snapshot.lunation).toEqual({
        event: 'full-moon',
        sign: 'Virgo',
        isEclipse: true,
      })
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given a week with no lunation, ingress, aspect or station, should return null for every optional field',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-03-23')

      expect(snapshot).toEqual({
        weekKey: '2026-03-23',
        sunSign: 'Aries',
        sunElement: 'fire',
        sunIngress: null,
        lunation: null,
        aspect: null,
        station: null,
      })
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week Mercury stations retrograde on 2026-06-29, should report a retrograde station',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-06-29')

      expect(snapshot.station).toEqual({ planet: 'mercury', kind: 'retrograde' })
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week Mercury stations direct on 2026-03-20, should report a direct station',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-03-16')

      expect(snapshot.station).toEqual({ planet: 'mercury', kind: 'direct' })
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week of the 2026-06-21 solstice, should report the Sun entering Cancer on that day',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-06-15')

      expect(snapshot.sunSign).toBe('Gemini')
      expect(snapshot.sunIngress).not.toBeNull()
      expect(snapshot.sunIngress?.planet).toBe('sun')
      expect(snapshot.sunIngress?.sign).toBe('Cancer')
      expect(snapshot.sunIngress?.at.slice(0, 10)).toBe('2026-06-21')
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the week of the 2026-03-20 equinox, should report the Sun entering Aries on that day',
    () => {
      const snapshot = buildWeeklySkySnapshot('2026-03-16')

      expect(snapshot.sunIngress?.planet).toBe('sun')
      expect(snapshot.sunIngress?.sign).toBe('Aries')
      expect(snapshot.sunIngress?.at.slice(0, 10)).toBe('2026-03-20')
    },
    SPEC_TIMEOUT_MS,
  )

  it(
    'Given the same week key twice, should return identical snapshots',
    () => {
      expect(buildWeeklySkySnapshot('2026-08-10')).toEqual(
        buildWeeklySkySnapshot('2026-08-10'),
      )
    },
    SPEC_TIMEOUT_MS,
  )

  it.each([
    ['a malformed key', '2026-8-10'],
    ['text', 'last week'],
    ['an impossible date', '2026-02-30'],
    ['a Tuesday', '2026-08-11'],
    ['a Sunday', '2026-08-09'],
  ])('Given %s, should throw', (_label, weekKey) => {
    expect(() => buildWeeklySkySnapshot(weekKey)).toThrow()
  })
})
