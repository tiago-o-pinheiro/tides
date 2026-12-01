import { describe, expect, it } from 'vitest'
import { MANIFEST_VERSION, TEST_MANIFEST } from './manifest'
import type { PatternDay, PatternWeather } from './types'

const weather = (overrides: Partial<PatternWeather> = {}): PatternWeather => ({
  temperatureC: 18,
  apparentTemperatureC: 16,
  pressureHpa: 1013,
  humidityPct: 60,
  cloudCoverPct: 40,
  windSpeedMs: 3,
  uvIndexMax: 5,
  precipitationMm: 2,
  weatherCode: 61,
  isDay: true,
  ...overrides,
})

const day = (overrides: Partial<PatternDay> = {}): PatternDay => ({
  localDayKey: '2025-03-10',
  intensity: 3,
  moodSlot: null,
  weather: weather(),
  moonPhaseAngle: Math.PI,
  moonIlluminationPct: 100,
  moonSign: 'cancer',
  natalMoonContact: true,
  ...overrides,
})

const entry = (templateId: string) => TEST_MANIFEST.find((e) => e.templateId === templateId)!

describe('[TEST_MANIFEST]', () => {
  it('Given manifestVersion 1, should freeze exactly 14 registry entries with unique ids', () => {
    expect(MANIFEST_VERSION).toBe(1)
    expect(TEST_MANIFEST).toHaveLength(14)
    expect(new Set(TEST_MANIFEST.map((e) => e.templateId)).size).toBe(14)
    expect(new Set(TEST_MANIFEST.map((e) => e.variable)).size).toBe(14)
  })

  it('Given the registry tables, should partition tiers as 10 core / 2 premium / 2 astro', () => {
    expect(TEST_MANIFEST.filter((e) => e.tier === 'core')).toHaveLength(10)
    expect(TEST_MANIFEST.filter((e) => e.tier === 'premium').map((e) => e.templateId)).toEqual([
      'pattern-pressure-fall',
      'pattern-rain-lead',
    ])
    expect(TEST_MANIFEST.filter((e) => e.tier === 'astro').map((e) => e.templateId)).toEqual([
      'pattern-moon-sign',
      'pattern-natal-moon',
    ])
  })

  it('Given the lunar family, should flag exactly moon-phase, moon-sign, and natal-moon', () => {
    expect(TEST_MANIFEST.filter((e) => e.lunar).map((e) => e.templateId)).toEqual([
      'pattern-moon-phase',
      'pattern-moon-sign',
      'pattern-natal-moon',
    ])
  })

  it('Given each variable, should derive from templateId without the pattern- prefix', () => {
    for (const e of TEST_MANIFEST) expect(e.variable).toBe(e.templateId.replace('pattern-', ''))
  })

  it('Given the weather family, should flag every weather-derived entry and no lunar entry', () => {
    const weatherIds = TEST_MANIFEST.filter((e) => e.weather).map((e) => e.templateId)
    expect(weatherIds).toHaveLength(11)
    for (const e of TEST_MANIFEST) expect(e.weather && e.lunar).toBe(false)
  })

  it('Given warmth, should read temperatureC and fall back to apparentTemperatureC when null', () => {
    const warmth = entry('pattern-warmth')
    expect(warmth.extract(day(), null, null)).toBe(18)
    expect(warmth.extract(day({ weather: weather({ temperatureC: null }) }), null, null)).toBe(16)
    expect(warmth.extract(day({ weather: null }), null, null)).toBeNull()
  })

  it('Given pressure-fall, should return prior-day pressure minus today (fall-positive) and null without an adjacent prior day', () => {
    const fall = entry('pattern-pressure-fall')
    const prev = day({ weather: weather({ pressureHpa: 1020 }) })
    expect(fall.extract(day(), prev, null)).toBe(7)
    expect(fall.extract(day(), null, null)).toBeNull()
    expect(fall.extract(day(), day({ weather: weather({ pressureHpa: null }) }), null)).toBeNull()
    expect(fall.lagFrame).toBe('trend')
  })

  it('Given rain-lead, should read the next calendar day precipitation and null without it', () => {
    const lead = entry('pattern-rain-lead')
    expect(lead.extract(day(), null, day({ weather: weather({ precipitationMm: 8 }) }))).toBe(8)
    expect(lead.extract(day(), null, null)).toBeNull()
    expect(lead.lagFrame).toBe('day-before')
  })

  it('Given daylight, should label day/night with night as the reference cell', () => {
    const daylight = entry('pattern-daylight')
    expect(daylight.extract(day(), null, null)).toBe('day')
    expect(daylight.extract(day({ weather: weather({ isDay: false }) }), null, null)).toBe('night')
    expect(daylight.extract(day({ weather: weather({ isDay: null }) }), null, null)).toBeNull()
    expect(daylight.referenceCell).toBe('night')
  })

  it('Given weather-kind, should collapse codes into families and skip unknown codes', () => {
    const kind = entry('pattern-weather-kind')
    expect(kind.extract(day(), null, null)).toBe('rain')
    expect(kind.extract(day({ weather: weather({ weatherCode: 0 }) }), null, null)).toBe('clear')
    expect(kind.extract(day({ weather: weather({ weatherCode: 42 }) }), null, null)).toBeNull()
    expect(kind.extract(day({ weather: weather({ weatherCode: null }) }), null, null)).toBeNull()
  })

  it('Given natal-moon, should label contact days with contact as the reference cell', () => {
    const natal = entry('pattern-natal-moon')
    expect(natal.extract(day(), null, null)).toBe('contact')
    expect(natal.extract(day({ natalMoonContact: false }), null, null)).toBe('no-contact')
    expect(natal.extract(day({ natalMoonContact: null }), null, null)).toBeNull()
    expect(natal.referenceCell).toBe('contact')
  })

  it('Given moon-phase, should read the phase angle as a circular predictor', () => {
    const phase = entry('pattern-moon-phase')
    expect(phase.extract(day(), null, null)).toBe(Math.PI)
    expect(phase.extract(day({ moonPhaseAngle: null }), null, null)).toBeNull()
    expect(phase.testKind).toBe('circular')
    expect(phase.tier).toBe('core')
  })
})
