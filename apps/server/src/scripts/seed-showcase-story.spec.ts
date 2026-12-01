import { describe, it, expect } from 'vitest'
import { buildShowcaseDay, selectShowcaseDays } from './seed-showcase-logic'

const USER = 'pin-user'
const NOW = new Date(2026, 8, 18, 21, 30)
const moonAngleFor = (index: number): number => (index * 0.37) % 6.28

const selections = selectShowcaseDays({ userId: USER, now: NOW, days: 372 })

const buildAll = (story?: { scoreOffset: (offsetDays: number) => number }) =>
  selections.map((selection, index) =>
    buildShowcaseDay({
      userId: USER,
      selection,
      moonAngleRadians: moonAngleFor(index),
      ...(story === undefined ? {} : { story }),
    }),
  )

describe('[buildShowcaseDay story hook]', () => {
  it('Given no story, should keep the output pinned to the pre-hook showcase values', () => {
    const days = buildAll()
    const pinned = [
      [0, '2025-09-12', 1, 0, 9, 25],
      [40, '2026-01-22', 3, 1, 57, 14.6],
      [80, '2026-05-04', 2, 1, 48, 27],
      [120, '2026-06-25', 2, 1, 39, 23.4],
      [160, '2026-08-14', 4, 3, 25, 30.5],
    ]
    for (const [index, localDayKey, intensity, moodSlot, cloudCoverPct, temperatureC] of pinned) {
      const day = days[index as number]!
      expect([day.localDayKey, day.intensity, day.moodSlot, day.weather.cloudCoverPct, day.weather.temperatureC]).toEqual([
        localDayKey,
        intensity,
        moodSlot,
        cloudCoverPct,
        temperatureC,
      ])
    }
  })

  it('Given a story that adds nothing, should equal the output without a story', () => {
    expect(buildAll({ scoreOffset: () => 0 })).toEqual(buildAll())
  })

  it('Given a story offset, should add it to the score before rounding and leave the weather alone', () => {
    const plain = buildAll()
    const heavier = buildAll({ scoreOffset: (offsetDays) => (offsetDays <= 13 ? 1.3 : 0) })
    let recentRaised = 0
    heavier.forEach((day, index) => {
      const base = plain[index]!
      expect(day.weather).toEqual(base.weather)
      expect(day.capturedAt).toEqual(base.capturedAt)
      if (day.offsetDays > 13) expect(day.intensity).toBe(base.intensity)
      else {
        expect(day.intensity).toBeGreaterThanOrEqual(base.intensity)
        if (day.intensity > base.intensity) recentRaised += 1
      }
    })
    expect(recentRaised).toBeGreaterThan(0)
  })
})
