import { describe, it, expect } from 'vitest'
import {
  findNearestSyzygy,
  getMeanNode,
  getTransitSnapshot,
  type LunationEventType,
  type TransitSnapshot,
} from '@tides/astro'
import { detectLunation } from './lunar-node-math'

const PEAK_ISO = '2026-04-17T00:00:00.000Z'
const PEAK_MS = new Date(PEAK_ISO).getTime()
const HOUR_MS = 60 * 60 * 1000
const SUN_DEGREES_PER_HOUR = 0.0411
const MOON_DEGREES_PER_HOUR = 0.55

const wrapDegree = (degree: number): number => ((degree % 30) + 30) % 30

const snapshotAt = (date: Date): TransitSnapshot => {
  const hoursFromPeak = (date.getTime() - PEAK_MS) / HOUR_MS
  return {
    capturedAt: date.toISOString(),
    positions: {
      sun: { sign: 'Aries', degree: wrapDegree(15 + hoursFromPeak * SUN_DEGREES_PER_HOUR) },
      moon: { sign: 'Aries', degree: wrapDegree(15 + hoursFromPeak * MOON_DEGREES_PER_HOUR) },
    } as TransitSnapshot['positions'],
  }
}

const alwaysPeak = () => PEAK_ISO

describe('[detectLunation]', () => {
  it('Given two different request times around the same lunation, should return identical absLongitude', () => {
    const nowTenHoursBefore = new Date(PEAK_MS - 10 * HOUR_MS)
    const nowTenHoursAfter = new Date(PEAK_MS + 10 * HOUR_MS)

    const earlyResult = detectLunation(
      snapshotAt(nowTenHoursBefore),
      nowTenHoursBefore,
      null,
      alwaysPeak,
      snapshotAt,
    )
    const lateResult = detectLunation(
      snapshotAt(nowTenHoursAfter),
      nowTenHoursAfter,
      null,
      alwaysPeak,
      snapshotAt,
    )

    expect(earlyResult).not.toBeNull()
    expect(lateResult).not.toBeNull()
    expect(earlyResult?.absLongitude).toBe(lateResult?.absLongitude)
  })

  it('Given a request time offset from the lunation instant, should not report the request-time longitude as absLongitude', () => {
    const now = new Date(PEAK_MS - 10 * HOUR_MS)
    const nowSky = snapshotAt(now)

    const result = detectLunation(nowSky, now, null, alwaysPeak, snapshotAt)

    expect(result).not.toBeNull()
    expect(result?.absLongitude).toBeCloseTo(15, 5)
    expect(result?.absLongitude).not.toBeCloseTo(nowSky.positions.sun.degree, 2)
  })

  it('Given a full moon within the band, should derive absLongitude from the Moon at the peak instant', () => {
    const now = new Date(PEAK_MS - 6 * HOUR_MS)
    const fullMoonSnapshotAt = (date: Date): TransitSnapshot => {
      const hoursFromPeak = (date.getTime() - PEAK_MS) / HOUR_MS
      return {
        capturedAt: date.toISOString(),
        positions: {
          sun: { sign: 'Taurus', degree: wrapDegree(5 + hoursFromPeak * SUN_DEGREES_PER_HOUR) },
          moon: {
            sign: 'Scorpio',
            degree: wrapDegree(5 + hoursFromPeak * MOON_DEGREES_PER_HOUR),
          },
        } as TransitSnapshot['positions'],
      }
    }

    const result = detectLunation(
      fullMoonSnapshotAt(now),
      now,
      null,
      alwaysPeak,
      fullMoonSnapshotAt,
    )

    expect(result?.event).toBe('full-moon')
    expect(result?.absLongitude).toBeCloseTo(215, 5)
  })

  it('Given no meanNodeLon, should never report an eclipse', () => {
    const now = new Date(PEAK_MS)
    const result = detectLunation(snapshotAt(now), now, null, alwaysPeak, snapshotAt)
    expect(result?.isEclipse).toBe(false)
  })

  it('Given a meanNodeLon within the eclipse orb of the peak-instant absLongitude, should report an eclipse', () => {
    const now = new Date(PEAK_MS - 4 * HOUR_MS)
    const result = detectLunation(snapshotAt(now), now, 16, alwaysPeak, snapshotAt)
    expect(result?.absLongitude).toBeCloseTo(15, 5)
    expect(result?.isEclipse).toBe(true)
  })

  it('Given now is 2 days from the peak — far outside the ±12° geometric band — should still resolve the peak (Ruling 2: detection must succeed anywhere in the card window)', () => {
    const now = new Date(PEAK_MS + 2 * 24 * HOUR_MS)
    const result = detectLunation(snapshotAt(now), now, null, alwaysPeak, snapshotAt)
    expect(result).not.toBeNull()
    expect(result?.dateUTC).toBe(PEAK_ISO)
    expect(result?.absLongitude).toBeCloseTo(15, 5)
  })

  it('Given now is 8 days from the peak — beyond even the eclipse window — should still resolve the correct peak instant, leaving window liveness to the selector', () => {
    const now = new Date(PEAK_MS + 8 * 24 * HOUR_MS)
    const result = detectLunation(snapshotAt(now), now, null, alwaysPeak, snapshotAt)
    expect(result).not.toBeNull()
    expect(result?.dateUTC).toBe(PEAK_ISO)
  })

  it('Given the syzygy search cannot resolve an instant, should fail detection rather than fall back to now', () => {
    const now = new Date(PEAK_MS)
    const neverFinds = () => null
    const result = detectLunation(snapshotAt(now), now, null, neverFinds, snapshotAt)
    expect(result).toBeNull()
  })

  describe('picking the nearer of two independently-resolved candidates', () => {
    const NEW_PEAK_ISO = '2026-04-17T00:00:00.000Z'
    const NEW_PEAK_MS = new Date(NEW_PEAK_ISO).getTime()
    const FULL_PEAK_ISO = '2026-05-01T00:00:00.000Z'
    const FULL_PEAK_MS = new Date(FULL_PEAK_ISO).getTime()

    const NEW_SKY: TransitSnapshot = {
      capturedAt: NEW_PEAK_ISO,
      positions: {
        sun: { sign: 'Aries', degree: 15 },
        moon: { sign: 'Aries', degree: 15 },
      } as TransitSnapshot['positions'],
    }
    const FULL_SKY: TransitSnapshot = {
      capturedAt: FULL_PEAK_ISO,
      positions: {
        sun: { sign: 'Taurus', degree: 5 },
        moon: { sign: 'Scorpio', degree: 5 },
      } as TransitSnapshot['positions'],
    }

    const dualSkyAt = (date: Date): TransitSnapshot | null => {
      if (date.getTime() === NEW_PEAK_MS) return NEW_SKY
      if (date.getTime() === FULL_PEAK_MS) return FULL_SKY
      return null
    }
    const dualFindNearestSyzygy = (_date: Date, event: LunationEventType): string =>
      event === 'new-moon' ? NEW_PEAK_ISO : FULL_PEAK_ISO

    it('Given now sits closer to the new-moon candidate, should report new-moon', () => {
      const now = new Date(NEW_PEAK_MS + HOUR_MS)
      const result = detectLunation(NEW_SKY, now, null, dualFindNearestSyzygy, dualSkyAt)
      expect(result?.event).toBe('new-moon')
    })

    it('Given now sits closer to the full-moon candidate, should report full-moon', () => {
      const now = new Date(FULL_PEAK_MS - HOUR_MS)
      const result = detectLunation(FULL_SKY, now, null, dualFindNearestSyzygy, dualSkyAt)
      expect(result?.event).toBe('full-moon')
    })
  })

  describe('2026-08-12 regression — real ephemeris, the reported bug (Eco said new moon, Today said crescent)', () => {
    const EXACT_MS = new Date('2026-08-12T17:37:58.125Z').getTime()
    const TOLERANCE_MS = 45 * 60 * 1000
    const DAY_MS = 24 * HOUR_MS

    it.each([0.5, 2, 7])(
      'Given now is %s days after the exact instant, should resolve the same eclipse-grade new moon (never drift with now)',
      (offsetDays) => {
        const now = new Date(EXACT_MS + offsetDays * DAY_MS)
        const sky = getTransitSnapshot(now)
        expect(sky).not.toBeNull()
        const meanNodeLon = getMeanNode(now)

        const result = detectLunation(sky as TransitSnapshot, now, meanNodeLon, findNearestSyzygy, getTransitSnapshot)

        expect(result).not.toBeNull()
        expect(result?.event).toBe('new-moon')
        expect(result?.isEclipse).toBe(true)
        expect(Math.abs(Date.parse(result!.dateUTC) - EXACT_MS)).toBeLessThanOrEqual(TOLERANCE_MS)
      },
    )

    it('Given now is 8 days after the exact instant — past the eclipse window, closer to the next full moon — should resolve that later syzygy rather than drift to now', () => {
      const now = new Date(EXACT_MS + 8 * DAY_MS)
      const sky = getTransitSnapshot(now)
      expect(sky).not.toBeNull()
      const meanNodeLon = getMeanNode(now)

      const result = detectLunation(sky as TransitSnapshot, now, meanNodeLon, findNearestSyzygy, getTransitSnapshot)

      expect(result).not.toBeNull()
      expect(result?.event).toBe('full-moon')
      expect(Math.abs(Date.parse(result!.dateUTC) - now.getTime())).toBeGreaterThan(TOLERANCE_MS)
    })
  })
})
