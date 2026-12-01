import { describe, expect, it } from 'vitest'
import { detectPatterns } from './detect-patterns'
import { getPatternCopy } from './get-pattern-copy'
import { createSeededRng, type SeededRng, dayKeyToEpochDay, epochDayToDayKey } from '@tides/awareness-engine'
import type { PatternDay, PatternInput, PatternWeather } from './types'

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  const v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const clampIntensity = (value: number): number => Math.max(1, Math.min(5, Math.round(value)))

const START = dayKeyToEpochDay('2025-03-01')
const N = 80

const rainDrivenDays = (seed: string): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < N; i++) {
    // An unequal split (30 rain / 50 clear) is deliberate: a balanced 2-cell
    // design always places the grand mean exactly midway between the two
    // cell means, so both cells tie for "most deviated" and the focus cell
    // becomes arbitrary. The imbalance breaks that structural tie so "rain"
    // is unambiguously the extreme cell.
    const isRain = i % 8 < 3
    const weatherCode = isRain ? 61 : 0
    const intensity = clampIntensity((isRain ? 4.6 : 2.7) + 0.25 * gaussian(rng))
    const weather: PatternWeather = {
      temperatureC: 15 + gaussian(rng) * 5,
      apparentTemperatureC: 15 + gaussian(rng) * 5,
      pressureHpa: 1013 + gaussian(rng) * 8,
      humidityPct: Math.max(0, Math.min(100, 60 + gaussian(rng) * 15)),
      cloudCoverPct: Math.max(0, Math.min(100, 50 + gaussian(rng) * 25)),
      windSpeedMs: Math.max(0, 4 + gaussian(rng) * 2),
      uvIndexMax: Math.max(0, 4 + gaussian(rng) * 2),
      precipitationMm: rng.next() * 2,
      weatherCode,
      isDay: rng.next() < 0.6,
    }
    days.push({
      localDayKey: epochDayToDayKey(START + i),
      intensity,
      moodSlot: null,
      weather,
      moonPhaseAngle: null,
      moonIlluminationPct: null,
      moonSign: null,
      natalMoonContact: null,
    })
  }
  return days
}

describe('[weather-kind rain] engine → copy end-to-end', () => {
  it('Given a genuine rain-driven intensity split, should surface pattern-weather-kind and resolve vetted rain copy from the engine-produced detail (no hand-built override)', () => {
    const input: PatternInput = {
      days: rainDrivenDays('rain-kind-e2e-v2'),
      tier: 'full',
      manifestVersion: 1,
      seed: 'rain-kind-e2e-v2',
    }
    const verdicts = detectPatterns(input)
    expect(verdicts).toHaveLength(1)

    const verdict = verdicts[0]!
    expect(verdict.templateId).toBe('pattern-weather-kind')
    expect(verdict.detail).toBe('rain')
    expect(verdict.direction).toBe('higher')
    expect(verdict.eventKey).toBe('weather-kind:higher:same-day:rain')

    for (const lang of ['en', 'es',  'pt-br'] as const) {
      const copy = getPatternCopy(verdict, lang)
      expect(copy).toBeDefined()
    }
    expect(getPatternCopy(verdict, 'en')).toEqual({
      title: 'More intensity on rainy days',
      body: 'Your feelings have tended to be more intense on rainy days.',
    })
  })
})
