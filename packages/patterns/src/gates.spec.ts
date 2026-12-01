import { describe, expect, it } from 'vitest'
import { GATES, assessWindow } from './gates'
import { dayKeyToEpochDay, epochDayToDayKey } from '@tides/awareness-engine'
import type { PatternDay, PatternWeather } from './types'

const weather: PatternWeather = {
  temperatureC: 18,
  apparentTemperatureC: 16,
  pressureHpa: 1013,
  humidityPct: 60,
  cloudCoverPct: 40,
  windSpeedMs: 3,
  uvIndexMax: 5,
  precipitationMm: 0,
  weatherCode: 1,
  isDay: true,
}

const START = dayKeyToEpochDay('2025-01-01')

const makeDays = (count: number, options: { stride?: number; weatherEvery?: number } = {}): PatternDay[] =>
  Array.from({ length: count }, (_, i) => ({
    localDayKey: epochDayToDayKey(START + Math.floor(i * (options.stride ?? 1))),
    intensity: (i % 5) + 1,
    moodSlot: null,
    weather: options.weatherEvery !== undefined && i % options.weatherEvery !== 0 ? null : weather,
    moonPhaseAngle: 1,
    moonIlluminationPct: 50,
    moonSign: 'aries',
    natalMoonContact: false,
  }))

describe('[assessWindow]', () => {
  it('Given no days, should be fully dark', () => {
    const window = assessWindow([])
    expect(window.dark).toBe(true)
    expect(window.days).toEqual([])
  })

  it('Given fewer than 45 entries, should be dark', () => {
    expect(assessWindow(makeDays(44)).dark).toBe(true)
  })

  it('Given 45 consecutive entries, should pass the global and density gates', () => {
    const window = assessWindow(makeDays(45))
    expect(window.dark).toBe(false)
    expect(window.spanDays).toBe(45)
    expect(window.coverage).toBe(1)
    expect(window.weatherSuppressed).toBe(false)
  })

  it('Given 60 entries scattered over a 128-day span, should be dark on density', () => {
    const window = assessWindow(makeDays(60, { stride: 130 / 60 }))
    expect(window.days.length).toBe(60)
    expect(window.days.length / window.spanDays).toBeLessThan(GATES.densityMin)
    expect(window.dark).toBe(true)
  })

  it('Given 200 consecutive entries, should trim the window to the trailing 180 days', () => {
    const window = assessWindow(makeDays(200))
    expect(window.days).toHaveLength(180)
    expect(window.spanDays).toBe(180)
    expect(window.days[0]!.localDayKey).toBe(epochDayToDayKey(START + 20))
  })

  it('Given weather on fewer than 60% of entries, should suppress the weather manifest without going dark', () => {
    const window = assessWindow(makeDays(90, { weatherEvery: 2 }))
    expect(window.dark).toBe(false)
    expect(window.coverage).toBeCloseTo(0.5, 5)
    expect(window.weatherSuppressed).toBe(true)
  })

  it('Given a span under three synodic cycles, should keep lunar hypotheses ineligible', () => {
    expect(assessWindow(makeDays(88)).lunarEligible).toBe(false)
    expect(assessWindow(makeDays(89)).lunarEligible).toBe(true)
  })

  it('Given duplicate localDayKeys, should keep one entry per day', () => {
    const days = [...makeDays(60), ...makeDays(5)]
    expect(assessWindow(days).days).toHaveLength(60)
  })
})

describe('[GATES.lunarContinuousMinN]', () => {
  it('Given the 4b loosening of the weather entry gate, should hold the lunar continuous paths at the pre-4b forty-five', () => {
    expect(GATES.lunarContinuousMinN).toBe(45)
  })

  it('Given the weather continuous gate, should not follow it downward', () => {
    expect(GATES.lunarContinuousMinN).toBeGreaterThan(GATES.continuousMinN)
  })
})
