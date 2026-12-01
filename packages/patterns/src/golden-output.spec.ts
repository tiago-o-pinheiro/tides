import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  createSeededRng,
  detectLeaning,
  detectPatterns,
  dayKeyToEpochDay,
  epochDayToDayKey,
  fnv1a,
  type PatternDay,
  type PatternWeather,
  type SeededRng,
} from './index'

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']
const START = dayKeyToEpochDay('2025-01-01')
const DAYS = 180

const gaussian = (rng: SeededRng): number => {
  let u = 0
  while (u === 0) u = rng.next()
  const v = rng.next()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

const clampIntensity = (value: number): number => Math.max(1, Math.min(5, Math.round(value)))

const makeWeather = (rng: SeededRng): PatternWeather => ({
  temperatureC: 15 + gaussian(rng) * 5,
  apparentTemperatureC: 15 + gaussian(rng) * 5,
  pressureHpa: 1013 + gaussian(rng) * 8,
  humidityPct: Math.max(0, Math.min(100, 60 + gaussian(rng) * 15)),
  cloudCoverPct: Math.max(0, Math.min(100, 50 + gaussian(rng) * 25)),
  windSpeedMs: Math.max(0, 4 + gaussian(rng) * 2),
  uvIndexMax: Math.max(0, 4 + gaussian(rng) * 2),
  precipitationMm: rng.next() < 0.7 ? 0 : rng.next() * 10,
  weatherCode: [0, 1, 2, 3, 61, 63][rng.nextInt(6)]!,
  isDay: rng.next() < 0.6,
})

const synthDay = (epochDay: number, intensity: number, weather: PatternWeather | null): PatternDay => {
  const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
  const sign = SIGNS[Math.floor(epochDay / 2.46) % 12]!
  return {
    localDayKey: epochDayToDayKey(epochDay),
    intensity,
    moodSlot: null,
    weather,
    moonPhaseAngle: angle,
    moonIlluminationPct: ((1 - Math.cos(angle)) / 2) * 100,
    moonSign: sign,
    natalMoonContact: sign === 'cancer',
  }
}

const nullHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-null')
  return Array.from({ length: DAYS }, (_, i) =>
    synthDay(START + i, clampIntensity(3 + 1.2 * gaussian(rng)), makeWeather(rng)),
  )
}

const pressureHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-pressure')
  return Array.from({ length: DAYS }, (_, i) => {
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = 1013 + 8 * g
    return synthDay(START + i, clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)), weather)
  })
}

const warmthHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-warmth')
  return Array.from({ length: DAYS }, (_, i) => {
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    weather.temperatureC = 15 + 5 * g
    weather.apparentTemperatureC = weather.temperatureC
    return synthDay(START + i, clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)), weather)
  })
}

const moonHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-moon')
  return Array.from({ length: DAYS }, (_, i) => {
    const epochDay = START + i
    const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
    return synthDay(
      epochDay,
      clampIntensity(3 + 1.5 * Math.cos(angle - Math.PI) + 0.4 * gaussian(rng)),
      makeWeather(rng),
    )
  })
}

const sparseHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-sparse')
  return Array.from({ length: 30 }, (_, i) => {
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = 1013 + 8 * g
    return synthDay(START + i * 3, clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)), weather)
  })
}

const lowCoverageHistory = (): PatternDay[] => {
  const rng = createSeededRng('golden-lowcoverage')
  return Array.from({ length: DAYS }, (_, i) => {
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = 1013 + 8 * g
    const covered = i % 5 < 2
    return synthDay(START + i, clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)), covered ? weather : null)
  })
}

const HISTORIES: Record<string, () => PatternDay[]> = {
  null: nullHistory,
  pressure: pressureHistory,
  warmth: warmthHistory,
  moon: moonHistory,
  sparse: sparseHistory,
  lowCoverage: lowCoverageHistory,
}

const SEED = 'golden-user:p2900'

const sha256 = (output: unknown): string =>
  createHash('sha256').update(JSON.stringify(output)).digest('hex')

interface GoldenCase {
  name: string
  verdictCount: number
  hash: string
}

const buildCases = (): { patterns: GoldenCase[]; leanings: GoldenCase[] } => {
  const patterns: GoldenCase[] = []
  const leanings: GoldenCase[] = []
  for (const [historyName, build] of Object.entries(HISTORIES)) {
    for (const tier of ['free', 'full'] as const) {
      for (const astrologyEnabled of [true, false]) {
        const output = detectPatterns({
          days: build(),
          tier,
          manifestVersion: 1,
          seed: SEED,
          astrologyEnabled,
        })
        patterns.push({
          name: `patterns:${historyName}:${tier}:astro-${astrologyEnabled}`,
          verdictCount: output.length,
          hash: sha256(output),
        })
      }
    }
    const leaning = detectLeaning({
      days: build(),
      tier: 'full',
      manifestVersion: 1,
      seed: SEED,
    })
    leanings.push({
      name: `leaning:${historyName}`,
      verdictCount: leaning === null ? 0 : 1,
      hash: sha256(leaning),
    })
  }
  return { patterns, leanings }
}

const EXPECTED_HASHES: Record<string, string> = {
  'leaning:lowCoverage': '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b',
  'leaning:moon': '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b',
  'leaning:null': '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b',
  'leaning:pressure': '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b',
  'leaning:sparse': '74234e98afe7498fb5daf1f36ac2d78acc339464f950703b8c019892f982b90b',
  'leaning:warmth': '273f5d9c0114dbcd0800015f5c108251b0b1f3bec85cef682b52196c836ea8fd',
  'patterns:lowCoverage:free:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:lowCoverage:free:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:lowCoverage:full:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:lowCoverage:full:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:moon:free:astro-false': '68537e2fe75032921329e1516c5c7e85c1f74ea6b7334cdce61246d7659e6b91',
  'patterns:moon:free:astro-true': '68537e2fe75032921329e1516c5c7e85c1f74ea6b7334cdce61246d7659e6b91',
  'patterns:moon:full:astro-false': '18caf1e969cb38293cad62947d99e330b44a56b151db3e03f4b0d03eb28c0bba',
  'patterns:moon:full:astro-true': '1eab2e4a89d12ba72354b29586b7531c01a2be0a3b04f7d0dbe863768e91ccde',
  'patterns:null:free:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:null:free:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:null:full:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:null:full:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:pressure:free:astro-false': '6cb501a3f5964fb2a5feb554fcf6e19cb20a57078a5ec37e89aa2a0a2244dfef',
  'patterns:pressure:free:astro-true': '6cb501a3f5964fb2a5feb554fcf6e19cb20a57078a5ec37e89aa2a0a2244dfef',
  'patterns:pressure:full:astro-false': '2685fdf76b829f04298872965f0c80948c3e1391f229bab0dec9d7ecec762115',
  'patterns:pressure:full:astro-true': 'c22125904996f31870c78a6cad0af42c5dbda094bb87db8f28746cf90f0d38ac',
  'patterns:sparse:free:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:sparse:free:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:sparse:full:astro-false': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:sparse:full:astro-true': '4f53cda18c2baa0c0354bb5f9a3ecbe5ed12ab4d8e11ba873c2f11161202b945',
  'patterns:warmth:free:astro-false': 'bc43c47c34b918973c5da313ac2706806d7b136628eef1629ac25bfc49a966ab',
  'patterns:warmth:free:astro-true': 'bc43c47c34b918973c5da313ac2706806d7b136628eef1629ac25bfc49a966ab',
  'patterns:warmth:full:astro-false': 'c9ae717980d718ccaa1091d1ef24c165ca02047d3d91da64a5e31cec93586874',
  'patterns:warmth:full:astro-true': '78704af9ae6f1e907968e4fc66864da980c08e22948701ddeda0d6f042ceec92',
}

const EXPECTED_RNG_FIRST_TEN: number[] = [
  0.5943232728168368, 0.9434207978192717, 0.3038350506685674, 0.7676531546749175, 0.4724067240022123,
  0.18585338001139462, 0.42020000610500574, 0.9188607693649828, 0.33713096287101507, 0.36950767668895423,
]
const EXPECTED_FNV1A_GOLDEN = 386248004

describe('[golden output]', () => {
  const { patterns, leanings } = buildCases()

  it('Given the fixture grid, should produce meaningful verdicts', () => {
    expect(patterns.filter((c) => c.verdictCount >= 1).length).toBeGreaterThanOrEqual(3)
    expect(leanings.filter((c) => c.verdictCount >= 1).length).toBeGreaterThanOrEqual(1)
  })

  it('Given every case, should match the pinned output hash', () => {
    const actual = Object.fromEntries([...patterns, ...leanings].map((c) => [c.name, c.hash]))
    expect(actual).toEqual(EXPECTED_HASHES)
  })

  it('Given the seeded rng, should reproduce its first ten values exactly', () => {
    const rng = createSeededRng('golden')
    const values = Array.from({ length: 10 }, () => rng.next())
    expect(values).toEqual(EXPECTED_RNG_FIRST_TEN)
  })

  it('Given a string, fnv1a should return the pinned hash', () => {
    expect(fnv1a('golden')).toBe(EXPECTED_FNV1A_GOLDEN)
  })
})
