import { describe, expect, it } from 'vitest'
import { autocorrelatedMood, createSeededRng, dayKeyToEpochDay } from '@tides/awareness-engine'
import {
  buildSleepSeries,
  calibrateSleepWeight,
  moodFromSleep,
  realisedSpearman,
  renderTables,
  simulateSleepPower,
  type SleepPowerConfig,
} from './run-sleep-power-simulation'

const tinyConfig = (target: number): SleepPowerConfig => ({
  coverages: [1, 0.5],
  targets: [target],
  historyDays: [90],
  floors: [0.4, 0.3],
  seeds: 6,
  resamples: 100,
  familySize: 2,
})

describe('[sleep power simulation]', () => {
  it('Given no planted sleep weight, should reproduce the engine mood generator exactly', () => {
    const series = buildSleepSeries(120, dayKeyToEpochDay('2026-03-02'), createSeededRng('s'), createSeededRng('m'))
    expect(moodFromSleep(series, 0)).toEqual(autocorrelatedMood(120, createSeededRng('m')))
  })

  it('Given a long weekly series, should sleep longer on weekend mornings than on weekdays', () => {
    const firstEpochDay = dayKeyToEpochDay('2026-03-02')
    const series = buildSleepSeries(700, firstEpochDay, createSeededRng('s'), createSeededRng('m'))
    const weekendMinutes: number[] = []
    const weekdayMinutes: number[] = []
    series.minutes.forEach((minutes, i) => {
      const weekday = (firstEpochDay + i + 4) % 7
      ;(weekday === 6 || weekday === 0 ? weekendMinutes : weekdayMinutes).push(minutes)
    })
    const average = (values: number[]): number => values.reduce((sum, value) => sum + value, 0) / values.length
    expect(average(weekendMinutes) - average(weekdayMinutes)).toBeGreaterThan(45)
  })

  it('Given a target Spearman r, should calibrate a planted weight whose realised r lands within 0.02', () => {
    const weight = calibrateSleepWeight(0.25)
    expect(Math.abs(realisedSpearman(weight, 60_000, 'check') - 0.25)).toBeLessThan(0.02)
  })

  it('Given the same configuration twice, should return identical cells', () => {
    expect(simulateSleepPower(tinyConfig(0.35))).toEqual(simulateSleepPower(tinyConfig(0.35)))
  })

  it('Given a strong planted effect and a null arm, should surface the planted one far more often', () => {
    const planted = simulateSleepPower(tinyConfig(0.6))
    const nullArm = simulateSleepPower(tinyConfig(0))
    const rateAt = (cells: typeof planted): number =>
      cells.find((cell) => cell.coverage === 1 && cell.floor === 0.3)!.rate
    expect(rateAt(planted)).toBeGreaterThanOrEqual(0.5)
    expect(rateAt(nullArm)).toBeLessThanOrEqual(0.34)
  })

  it('Given the cells, should render one table per coverage level', () => {
    const rendered = renderTables(simulateSleepPower(tinyConfig(0.35)), tinyConfig(0.35))
    expect(rendered.match(/### Sleep coverage/g)).toHaveLength(2)
  })
})
