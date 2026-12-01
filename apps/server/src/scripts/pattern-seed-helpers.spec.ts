import { describe, it, expect, vi, beforeEach } from 'vitest'
import { spearman } from '@tides/patterns'
import { dictionaries } from '@tides/translations'
import {
  buildCloudFreeDays,
  buildLunarStrongPremiumDays,
  buildNoiseDays,
  buildPressureFallPremiumDays,
  seedDays,
} from './pattern-seed-helpers'

const mocks = vi.hoisted(() => ({ moodEntryCreate: vi.fn() }))

vi.mock('../services/db/prisma', () => ({
  prisma: { moodEntry: { create: mocks.moodEntryCreate } },
}))

const writtenRows = (): {
  moodSlot: number
  descriptor: string
  intensity: number
  weatherSnapshot: { create: { isLiveAnchored: boolean; isReplayFetched: boolean } }
}[] => mocks.moodEntryCreate.mock.calls.map(([args]) => args.data)

const slotIntensityCorrelation = (days: { moodSlot: number; intensity: number }[]): number => {
  const rho = spearman(
    days.map((day) => day.moodSlot),
    days.map((day) => day.intensity),
  )
  expect(rho).not.toBeNull()
  return Math.abs(rho as number)
}

describe('[pattern day builders]', () => {
  it('Given the tuned seeds, should keep the intensity and weather streams the cohorts were calibrated on', () => {
    const cloud = buildCloudFreeDays(12, 'golden:cloud')
    expect(cloud.map((day) => day.intensity)).toEqual([2, 1, 2, 4, 2, 5, 2, 3, 1, 4, 5, 2])
    expect(cloud.map((day) => day.weather.cloudCoverPct)).toEqual([
      26, 34, 22, 43, 16, 88, 37, 44, 19, 6, 84, 27,
    ])

    const noise = buildNoiseDays(12, 'golden:noise')
    expect(noise.map((day) => day.intensity)).toEqual([2, 3, 2, 2, 2, 4, 3, 1, 4, 3, 2, 3])

    const pressure = buildPressureFallPremiumDays(12, 'golden:pressure')
    expect(pressure.map((day) => day.intensity)).toEqual([3, 1, 3, 3, 3, 3, 2, 5, 3, 3, 4, 1])
    expect(pressure.map((day) => day.weather.pressureHpa)).toEqual([
      1011.9, 1019.8, 1017.7, 1011.2, 1004.6, 1011.7, 1020.3, 1019.8, 1012.6, 1005.6, 1007.8,
      1017.4,
    ])
  })

  it('Given a seeded cohort, should give every day a mood slot rather than leaving it unplaced', () => {
    for (const days of [
      buildCloudFreeDays(130, 'pattern-fixture:cloud-free'),
      buildNoiseDays(130, 'pattern-fixture:noise-free'),
      buildPressureFallPremiumDays(130, 'pattern-fixture:pressure-premium'),
      buildLunarStrongPremiumDays(145, 'pattern-fixture:lunar-premium'),
    ]) {
      expect(days.length).toBeGreaterThan(0)
      for (const day of days) {
        expect(Number.isInteger(day.moodSlot)).toBe(true)
        expect(day.moodSlot).toBeGreaterThanOrEqual(0)
        expect(day.moodSlot).toBeLessThanOrEqual(4)
      }
    }
  })

  it('Given a seeded cohort, should emit slot 0 alongside every other slot', () => {
    const slots = new Set(buildCloudFreeDays(130, 'pattern-fixture:cloud-free').map((d) => d.moodSlot))
    expect([...slots].sort()).toEqual([0, 1, 2, 3, 4])
  })

  it('Given a seeded cohort, should not rank-correlate the mood slot with the intensity', () => {
    expect(slotIntensityCorrelation(buildCloudFreeDays(130, 'pattern-fixture:cloud-free'))).toBeLessThan(0.25)
    expect(slotIntensityCorrelation(buildNoiseDays(130, 'pattern-fixture:noise-free'))).toBeLessThan(0.25)
    expect(
      slotIntensityCorrelation(buildLunarStrongPremiumDays(145, 'pattern-fixture:lunar-premium')),
    ).toBeLessThan(0.25)
  })

  it('Given the same seed twice, should build the same days', () => {
    expect(buildCloudFreeDays(40, 'repeat')).toEqual(buildCloudFreeDays(40, 'repeat'))
  })

  it('Given different seeds, should build different slots', () => {
    expect(buildCloudFreeDays(40, 'seed-a').map((day) => day.moodSlot)).not.toEqual(
      buildCloudFreeDays(40, 'seed-b').map((day) => day.moodSlot),
    )
  })
})

describe('[seedDays]', () => {
  beforeEach(() => {
    mocks.moodEntryCreate.mockReset()
    mocks.moodEntryCreate.mockResolvedValue({})
  })

  it('Given a seeded cohort, should write the fixture mood slot on every row instead of leaving it null', async () => {
    const days = buildCloudFreeDays(30, 'seed-days:slots')
    await seedDays('user-1', days)

    const rows = writtenRows()
    expect(rows).toHaveLength(days.length)
    expect(rows.map((row) => row.moodSlot)).toEqual(days.map((day) => day.moodSlot))
    expect(rows.every((row) => row.moodSlot !== null && row.moodSlot !== undefined)).toBe(true)
  })

  it('Given a seeded cohort, should live-anchor every weather snapshot so the pattern engine reads it', async () => {
    await seedDays('user-1', buildCloudFreeDays(30, 'seed-days:anchor'))

    for (const row of writtenRows()) {
      expect(row.weatherSnapshot.create.isLiveAnchored).toBe(true)
      expect(row.weatherSnapshot.create.isReplayFetched).toBe(false)
    }
  })

  it('Given a locale, should describe each row with that locale word for the slot it wrote', async () => {
    const days = buildCloudFreeDays(30, 'seed-days:locale')
    await seedDays('user-1', days, 'es')

    for (const row of writtenRows()) {
      expect(row.descriptor).toBe(dictionaries.es[`today.mood.${row.moodSlot}` as 'today.mood.0'])
    }
  })

  it('Given no locale, should describe each row in English', async () => {
    await seedDays('user-1', buildCloudFreeDays(10, 'seed-days:default'))

    for (const row of writtenRows()) {
      expect(row.descriptor).toBe(dictionaries.en[`today.mood.${row.moodSlot}` as 'today.mood.0'])
    }
  })
})
