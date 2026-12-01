import { describe, expect, it } from 'vitest'
import { compareCandidateStrength, detectPatterns } from './detect-patterns'
import { FLOORS } from './floors'
import { GATES } from './gates'
import { dayKeyToEpochDay, epochDayToDayKey, createSeededRng, type SeededRng, spearman, partialSpearman, movingBlockBootstrap, circularLinear, dayOfYearAngle } from '@tides/awareness-engine'
import type { PatternTuning } from './tuning'
import type { PatternDay, PatternInput, PatternWeather } from './types'

const SIGNS = ['aries', 'taurus', 'gemini', 'cancer', 'leo', 'virgo', 'libra', 'scorpio', 'sagittarius', 'capricorn', 'aquarius', 'pisces']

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

const START = dayKeyToEpochDay('2025-01-01')

const pressureDrivenDays = (
  seed: string,
  n: number,
  options: { stride?: number; luckyHalf?: boolean; cloudShadow?: boolean } = {},
): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const epochDay = START + Math.floor(i * (options.stride ?? 1))
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = 1013 + 8 * g
    if (options.cloudShadow) {
      weather.cloudCoverPct = Math.max(0, Math.min(100, 50 - 12 * g + gaussian(rng) * 6))
    }
    const drive = options.luckyHalf && i >= n / 2 ? gaussian(rng) : g
    days.push(synthDay(epochDay, clampIntensity(3 + 1.4 * drive + 0.4 * gaussian(rng)), weather))
  }
  return days
}

const noiseDays = (seed: string, n: number, stride = 1): PatternDay[] => {
  const rng = createSeededRng(seed)
  return Array.from({ length: n }, (_, i) =>
    synthDay(START + Math.floor(i * stride), clampIntensity(3 + 1.2 * gaussian(rng)), makeWeather(rng)),
  )
}

const seasonConfoundedDays = (seed: string, n: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const start = dayKeyToEpochDay('2025-02-01')
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const t = i / n
    const weather = makeWeather(rng)
    weather.temperatureC = 5 + 20 * t + gaussian(rng) * 0.8
    weather.apparentTemperatureC = weather.temperatureC
    days.push(synthDay(start + i, clampIntensity(1.5 + 3.5 * t + 0.35 * gaussian(rng)), weather))
  }
  return days
}

const lunarDays = (seed: string, n: number, amplitude: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const epochDay = START + i
    const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
    days.push(
      synthDay(
        epochDay,
        clampIntensity(3 + amplitude * Math.cos(angle - Math.PI) + 0.4 * gaussian(rng)),
        makeWeather(rng),
      ),
    )
  }
  return days
}

const mixedWeatherDays = (
  seed: string,
  n: number,
  pressureCoef: number,
  tempCoef: number,
  noiseCoef: number,
): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const epochDay = START + i
    const g = gaussian(rng)
    const tempG = gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = 1013 + 8 * g
    weather.temperatureC = 15 + 5 * tempG
    weather.apparentTemperatureC = weather.temperatureC
    const pressureDrive = i < n / 2 ? g : gaussian(rng)
    const raw = 3 + pressureCoef * pressureDrive + tempCoef * tempG + noiseCoef * gaussian(rng)
    days.push(synthDay(epochDay, clampIntensity(raw), weather))
  }
  return days
}

const fallDrivenDays = (seed: string, n: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  let pressure = 1013
  for (let i = 0; i < n; i++) {
    const previousPressure = pressure
    pressure += 3 * gaussian(rng)
    const weather = makeWeather(rng)
    weather.pressureHpa = pressure
    const fall = previousPressure - pressure
    days.push(synthDay(START + i, clampIntensity(3 + 0.5 * fall + 0.4 * gaussian(rng)), weather))
  }
  return days
}

// Humidity and cloud cover carry the same values on every day, so the two
// manifest entries produce bit-identical rows and therefore an exact priority
// tie — the case the old cull answered by discarding every weather survivor.
const twinWeatherDays = (seed: string, n: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const g = gaussian(rng)
    const weather = makeWeather(rng)
    const shared = Math.max(0, Math.min(100, 50 + 20 * g))
    weather.cloudCoverPct = shared
    weather.humidityPct = shared
    days.push(synthDay(START + i, clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)), weather))
  }
  return days
}

// The moon sign takes exactly the two values that natal contact partitions on,
// so `pattern-moon-sign` and `pattern-natal-moon` describe the identical split
// of the identical intensities and tie exactly. The 40/60 imbalance keeps the
// focus cell of the sign test unambiguous.
const twinLunarDays = (seed: string, n: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const epochDay = START + i
    const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
    const contact = rng.next() < 0.4
    days.push({
      localDayKey: epochDayToDayKey(epochDay),
      intensity: clampIntensity(contact ? 4.4 + 0.3 * gaussian(rng) : 1.6 + 0.3 * gaussian(rng)),
      moodSlot: null,
      weather: makeWeather(rng),
      moonPhaseAngle: angle,
      moonIlluminationPct: ((1 - Math.cos(angle)) / 2) * 100,
      moonSign: contact ? 'cancer' : 'leo',
      natalMoonContact: contact,
    })
  }
  return days
}

const input = (
  days: PatternDay[],
  tier: 'free' | 'full',
  seed: string,
  astrologyEnabled = false,
): PatternInput => ({
  days,
  tier,
  manifestVersion: 1,
  seed,
  astrologyEnabled,
})

describe('[detectPatterns]', () => {
  it('Given a planted pressure→intensity relation over 120 days, should surface it with the full audit envelope', () => {
    const verdicts = detectPatterns(input(pressureDrivenDays('planted-pressure', 120), 'full', 'seed-a'))
    expect(verdicts).toHaveLength(1)
    const verdict = verdicts[0]!
    expect(verdict.templateId).toBe('pattern-pressure')
    expect(verdict.eventKey).toBe('pressure:higher:same-day')
    expect(verdict.variable).toBe('pressure')
    expect(verdict.direction).toBe('higher')
    expect(verdict.lagFrame).toBe('same-day')
    expect(verdict.moodTarget).toBe('intensity')
    expect(verdict.priority).toBeGreaterThan(FLOORS.rho ** 2)
    expect(verdict.detail).toBeUndefined()
    const audit = verdict.contextJson
    expect(audit.schemaKind).toBe('pattern-audit')
    expect(audit.manifestVersion).toBe(1)
    expect(audit.rho).toBeGreaterThan(0.5)
    expect(audit.p).toBeLessThanOrEqual(0.05)
    expect(audit.q).toBeLessThanOrEqual(0.05)
    expect(audit.n).toBe(120)
    expect(audit.windowDays).toBe(120)
    expect(audit.halfSplit.a).toBeGreaterThan(FLOORS.rho)
    expect(audit.halfSplit.b).toBeGreaterThan(FLOORS.rho)
    expect(audit.coverage).toBe(1)
    expect(audit.requiredTier).toBe('core')
  })

  it('Given the same planted core signal on the free tier, should surface identically', () => {
    const verdicts = detectPatterns(input(pressureDrivenDays('planted-pressure', 120), 'free', 'seed-a'))
    expect(verdicts).toHaveLength(1)
    expect(verdicts[0]!.templateId).toBe('pattern-pressure')
  })

  it('Given pure noise across several seeds, should stay silent', () => {
    for (const seed of ['ruido-1', 'ruido-2', 'ruido-3', 'ruido-4']) {
      expect(detectPatterns(input(noiseDays(seed, 100, 1.5), 'full', `seed-${seed}`))).toEqual([])
    }
  })

  it('Given a warmth signal fully explained by the season, should be suppressed by the season partial', () => {
    const days = seasonConfoundedDays('season-warmth', 150)
    const x = days.map((d) => d.weather!.temperatureC!)
    const y = days.map((d) => d.intensity)
    const inSample = movingBlockBootstrap(x, y, spearman, createSeededRng('season-check'), 500)
    expect(inSample!.observed).toBeGreaterThan(FLOORS.rho)
    expect(inSample!.pValue).toBeLessThanOrEqual(0.05)
    const partial = partialSpearman(x, y, {
      sin: days.map((d) => Math.sin(dayOfYearAngle(d.localDayKey))),
      cos: days.map((d) => Math.cos(dayOfYearAngle(d.localDayKey))),
    })
    expect(Math.abs(partial!)).toBeLessThan(FLOORS.rho)
    expect(detectPatterns(input(days, 'full', 'seed-c'))).toEqual([])
  })

  it('Given 60 entries scattered below 50% density, should stay dark even with a strong planted signal', () => {
    const days = pressureDrivenDays('planted-pressure', 60, { stride: 130 / 60 })
    expect(detectPatterns(input(days, 'full', 'seed-d'))).toEqual([])
  })

  it('Given the same 60 entries on consecutive days, should surface the planted signal', () => {
    const verdicts = detectPatterns(input(pressureDrivenDays('planted-pressure', 60), 'full', 'seed-d'))
    expect(verdicts).toHaveLength(1)
    expect(verdicts[0]!.templateId).toBe('pattern-pressure')
    expect(verdicts[0]!.contextJson.windowDays).toBe(60)
  })

  it('Given a relation present only in the first half, should fail the temporal split and stay silent', () => {
    const days = pressureDrivenDays('lucky-window', 120, { luckyHalf: true })
    const x = days.map((d) => d.weather!.pressureHpa!)
    const y = days.map((d) => d.intensity)
    expect(Math.abs(spearman(x, y)!)).toBeGreaterThan(FLOORS.rho)
    const laterHalfRho = spearman(x.slice(60), y.slice(60))
    expect(Math.abs(laterHalfRho!)).toBeLessThan(FLOORS.rho)
    expect(detectPatterns(input(days, 'full', 'seed-e'))).toEqual([])
  })

  it('Given a pressure candidate whose data is concentrated in one half (only 3 usable points fall on the other side of the temporal split), should fail replication and stay silent (regression: n=3 halves used to trivially clear the rho floor, since Spearman at n=3 can only ever land on +-0.5 or +-1)', () => {
    const rng = createSeededRng('sparse-half')
    const totalDays = 120
    const sparseFrom = 57 // days [57, 119] carry pressure data — 63 rows, split lands at index 60
    const days: PatternDay[] = []
    for (let i = 0; i < totalDays; i++) {
      const epochDay = START + i
      const hasPressure = i >= sparseFrom
      const weather = makeWeather(rng)
      const g = gaussian(rng)
      weather.pressureHpa = hasPressure ? 1013 + 8 * g : null
      const intensity = hasPressure ? clampIntensity(3 + 1.4 * g + 0.4 * gaussian(rng)) : clampIntensity(3 + 1.2 * gaussian(rng))
      days.push(synthDay(epochDay, intensity, weather))
    }
    const sparseRows = days.filter((_d, i) => i >= sparseFrom && i < 60)
    expect(sparseRows).toHaveLength(3)
    expect(detectPatterns(input(days, 'full', 'seed-sparse-half'))).toEqual([])
  })

  it('Given a daylight candidate where one half concentrates a label into a too-small cell (3 night rows out of 60), should drop that half via the same cellMinN guard the main path enforces and stay silent (regression: replicateAcrossSplit used to call onewayEffect on the unfiltered half, letting a 3-sample cell drive a false replication)', () => {
    const rng = createSeededRng('daylight-sparse-cell')
    const totalDays = 120
    const days: PatternDay[] = []
    for (let i = 0; i < totalDays; i++) {
      const epochDay = START + i
      const weather = makeWeather(rng)
      const isDay = i < 60 ? i >= 3 : i % 2 === 0
      weather.isDay = isDay
      days.push(synthDay(epochDay, isDay ? 1 : 5, weather))
    }
    expect(detectPatterns(input(days, 'full', 'seed-daylight-sparse'))).toEqual([])
  })

  it('Given a genuinely-replicating pressure candidate with two healthy 60-point halves, should still surface it (regression: the replicationMinHalfN=10 floor must not block well-powered candidates)', () => {
    const days = pressureDrivenDays('healthy-halves', 120)
    const verdicts = detectPatterns(input(days, 'full', 'seed-healthy'))
    expect(verdicts).toHaveLength(1)
    const verdict = verdicts[0]!
    expect(verdict.templateId).toBe('pattern-pressure')
    const audit = verdict.contextJson
    expect(audit.n).toBe(120)
    expect(Math.abs(audit.halfSplit.a)).toBeGreaterThan(FLOORS.rho)
    expect(Math.abs(audit.halfSplit.b)).toBeGreaterThan(FLOORS.rho)
  })

  it('Given a lunar signal above the general floor but below the lunar floor, should stay silent', () => {
    const days = lunarDays('lunar-weak', 120, 0.24)
    const theta = days.map((d) => d.moonPhaseAngle!)
    const y = days.map((d) => d.intensity)
    const check = circularLinear(theta, y, createSeededRng('lunar-weak-check'), 500)
    expect(check!.r2).toBeGreaterThan(FLOORS.r2)
    expect(check!.r2).toBeLessThan(FLOORS.lunarR2)
    expect(check!.p).toBeLessThanOrEqual(0.05)
    expect(detectPatterns(input(days, 'free', 'seed-f'))).toEqual([])
  })

  it('Given a strong lunar signal spanning more than three synodic cycles, should surface with the peak bucket', () => {
    const verdicts = detectPatterns(input(lunarDays('lunar-strong', 120, 1.6), 'free', 'seed-f2'))
    expect(verdicts).toHaveLength(1)
    const verdict = verdicts[0]!
    expect(verdict.templateId).toBe('pattern-moon-phase')
    expect(verdict.detail).toBe('full')
    expect(verdict.direction).toBe('higher')
    expect(verdict.eventKey).toBe('moon-phase:higher:same-day:full')
    expect(verdict.contextJson.r2).toBeGreaterThan(FLOORS.lunarR2)
    expect(verdict.contextJson.requiredTier).toBe('core')
  })

  it('Given the same strong lunar signal in a window under three synodic cycles, should stay silent', () => {
    expect(detectPatterns(input(lunarDays('lunar-strong', 80, 1.6), 'free', 'seed-f3'))).toEqual([])
  })

  it('Given a strong lunar signal on fewer rows than the lunar continuous minimum, should stay silent even though the weather minimum would admit it', () => {
    const days = lunarDays('lunar-strong', 120, 1.6).map((day, i) =>
      i % 3 === 0 ? day : { ...day, moonPhaseAngle: null },
    )
    const lunarRows = days.filter((day) => day.moonPhaseAngle !== null).length
    expect(lunarRows).toBeGreaterThanOrEqual(GATES.continuousMinN)
    expect(lunarRows).toBeLessThan(GATES.lunarContinuousMinN)

    expect(detectPatterns(input(days, 'free', 'seed-f4'))).toEqual([])

    const withoutTheLunarMinimum: PatternTuning = {
      gates: { ...GATES, lunarContinuousMinN: GATES.continuousMinN },
      floors: FLOORS,
    }
    const verdicts = detectPatterns(input(days, 'free', 'seed-f4'), withoutTheLunarMinimum)
    expect(verdicts.map((verdict) => verdict.templateId)).toContain('pattern-moon-phase')
  })

  it('Given a pressure-fall-only signal on the free tier, should stay silent because premium entries are not run', () => {
    expect(detectPatterns(input(fallDrivenDays('fall-signal', 120), 'free', 'seed-g'))).toEqual([])
  })

  it('Given the same pressure-fall signal on the full tier, should surface the trend pattern', () => {
    const verdicts = detectPatterns(input(fallDrivenDays('fall-signal', 120), 'full', 'seed-g'))
    expect(verdicts).toHaveLength(1)
    const verdict = verdicts[0]!
    expect(verdict.templateId).toBe('pattern-pressure-fall')
    expect(verdict.eventKey).toBe('pressure-fall:higher:trend')
    expect(verdict.lagFrame).toBe('trend')
    expect(verdict.contextJson.requiredTier).toBe('premium')
  })

  it('Given cloud cover shadowing a pressure signal, should surface only the strongest weather survivor', () => {
    const days = pressureDrivenDays('cloud-shadow', 120, { cloudShadow: true })
    const cloudRho = spearman(days.map((d) => d.weather!.cloudCoverPct!), days.map((d) => d.intensity))
    expect(Math.abs(cloudRho!)).toBeGreaterThan(FLOORS.rho)
    const verdicts = detectPatterns(input(days, 'full', 'seed-h'))
    expect(verdicts).toHaveLength(1)
    expect(verdicts[0]!.templateId).toBe('pattern-pressure')
  })

  it('Given a spurious high-priority weather signal that fails the split alongside a genuine lower-priority one that passes, should surface the genuine signal', () => {
    const days = mixedWeatherDays('mix-10', 120, 2.8, 1.6, 0.2)
    const pressure = days.map((d) => d.weather!.pressureHpa!)
    const temp = days.map((d) => d.weather!.temperatureC!)
    const y = days.map((d) => d.intensity)
    const half = 60
    expect(Math.abs(spearman(pressure, y)!)).toBeGreaterThan(Math.abs(spearman(temp, y)!))
    expect(Math.abs(spearman(pressure.slice(half), y.slice(half))!)).toBeLessThan(FLOORS.rho)
    expect(Math.abs(spearman(temp.slice(0, half), y.slice(0, half))!)).toBeGreaterThan(FLOORS.rho)
    expect(Math.abs(spearman(temp.slice(half), y.slice(half))!)).toBeGreaterThan(FLOORS.rho)
    const verdicts = detectPatterns(input(days, 'full', 'seed-mix'))
    expect(verdicts).toHaveLength(1)
    expect(verdicts[0]!.templateId).toBe('pattern-warmth')
  })

  it('Given the same input and seed twice, should return identical verdicts', () => {
    const days = pressureDrivenDays('planted-pressure', 120)
    const a = detectPatterns(input(days, 'full', 'seed-i'))
    const b = detectPatterns(input(days, 'full', 'seed-i'))
    expect(a).toEqual(b)
    expect(a).toHaveLength(1)
  })

  it('Given a mismatched manifestVersion, should stay silent', () => {
    const days = pressureDrivenDays('planted-pressure', 120)
    const mismatched = { days, tier: 'full', manifestVersion: 2, seed: 'seed-x' } as unknown as PatternInput
    expect(detectPatterns(mismatched)).toEqual([])
  })

  it('Given two weather variables carrying the identical series, should surface the stronger-ranked one rather than discarding both', () => {
    const days = twinWeatherDays('twin-weather', 120)
    const cloud = days.map((d) => d.weather!.cloudCoverPct!)
    const humidity = days.map((d) => d.weather!.humidityPct!)
    expect(humidity).toEqual(cloud)

    const verdicts = detectPatterns(input(days, 'full', 'seed-twin-weather'))
    const weatherVerdicts = verdicts.filter((v) => v.variable === 'cloud' || v.variable === 'humidity')
    expect(weatherVerdicts).toHaveLength(1)
    expect(weatherVerdicts[0]!.templateId).toBe('pattern-cloud')
  })

  it('Given two equal-priority non-weather candidates, should return them ranked rather than going silent', () => {
    const days = twinLunarDays('twin-lunar', 150)
    const verdicts = detectPatterns(input(days, 'full', 'seed-twin-lunar', true))
    const templateIds = verdicts.map((v) => v.templateId)
    expect(templateIds).toContain('pattern-moon-sign')
    expect(templateIds).toContain('pattern-natal-moon')
    const tied = verdicts.filter(
      (v) => v.templateId === 'pattern-moon-sign' || v.templateId === 'pattern-natal-moon',
    )
    expect(tied).toHaveLength(2)
    expect(tied[0]!.priority).toBe(tied[1]!.priority)
    expect(verdicts[0]!.templateId).toBe('pattern-moon-sign')
    expect(detectPatterns(input(days, 'full', 'seed-twin-lunar', true))).toEqual(verdicts)
  })

  it('Given two independently-planted signals (a weather one and a non-competing lunar one), should surface both, ranked with the stronger priority first', () => {
    const rng = createSeededRng('two-signal')
    const n = 150
    const days: PatternDay[] = []
    for (let i = 0; i < n; i++) {
      const epochDay = START + i
      const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
      const pressureG = gaussian(rng)
      const weather = makeWeather(rng)
      weather.pressureHpa = 1013 + 8 * pressureG
      const lunarDrive = 1.8 * Math.cos(angle - Math.PI)
      const intensity = clampIntensity(3 + 1.4 * pressureG + lunarDrive + 0.3 * gaussian(rng))
      const sign = SIGNS[Math.floor(epochDay / 2.46) % 12]!
      days.push({
        localDayKey: epochDayToDayKey(epochDay),
        intensity,
        moodSlot: null,
        weather,
        moonPhaseAngle: angle,
        moonIlluminationPct: ((1 - Math.cos(angle)) / 2) * 100,
        moonSign: sign,
        natalMoonContact: sign === 'cancer',
      })
    }

    const verdicts = detectPatterns(input(days, 'full', 'seed-two-signal'))
    expect(verdicts.length).toBeGreaterThanOrEqual(2)
    const templateIds = verdicts.map((v) => v.templateId)
    expect(templateIds).toContain('pattern-pressure')
    expect(templateIds).toContain('pattern-moon-phase')
    for (let i = 1; i < verdicts.length; i++) {
      expect(verdicts[i - 1]!.priority).toBeGreaterThanOrEqual(verdicts[i]!.priority)
    }
  })
})

const natalMoonDrivenDays = (seed: string, n: number): PatternDay[] => {
  const rng = createSeededRng(seed)
  const days: PatternDay[] = []
  for (let i = 0; i < n; i++) {
    const epochDay = START + i
    const angle = ((epochDay % 29.53) / 29.53) * Math.PI * 2
    // Contact is an independent coin flip, not a function of day index — a
    // period-2 (or otherwise autocorrelated) label sequence drives the block
    // bootstrap's adaptive block length to its ceiling (24, see
    // block-resample.ts), which then reconstructs the same alternation in
    // most null resamples and drowns the real effect. An i.i.d. label keeps
    // the block length at its floor, matching a real contact/no-contact
    // sequence's near-zero day-to-day persistence.
    const contact = rng.next() < 0.5
    const intensity = clampIntensity(contact ? 4.4 + 0.3 * gaussian(rng) : 1.6 + 0.3 * gaussian(rng))
    days.push({
      localDayKey: epochDayToDayKey(epochDay),
      intensity,
      moodSlot: null,
      // Weather withheld on every day: coverage falls to 0, which suppresses
      // every weather-tagged manifest entry and isolates the lunar family
      // (moon-phase/moon-sign/natal-moon) as the only candidates that can fire.
      weather: null,
      moonPhaseAngle: angle,
      moonIlluminationPct: ((1 - Math.cos(angle)) / 2) * 100,
      moonSign: SIGNS[Math.floor(epochDay / 2.46) % 12]!,
      natalMoonContact: contact,
    })
  }
  return days
}

describe('[detectPatterns] astrologyEnabled gate', () => {
  it('Given the layer on and a planted natal-moon contact signal, should surface pattern-natal-moon', () => {
    const days = natalMoonDrivenDays('natal-moon-on', 120)
    const verdicts = detectPatterns({
      days,
      tier: 'full',
      manifestVersion: 1,
      seed: 'seed-natal-moon-on',
      astrologyEnabled: true,
    })
    expect(verdicts.map((v) => v.templateId)).toContain('pattern-natal-moon')
  })

  it('Given the layer off and the same planted natal-moon contact signal, should never surface an astro-tier verdict', () => {
    const days = natalMoonDrivenDays('natal-moon-off', 120)
    const verdicts = detectPatterns({
      days,
      tier: 'full',
      manifestVersion: 1,
      seed: 'seed-natal-moon-off',
      astrologyEnabled: false,
    })
    const templateIds = verdicts.map((v) => v.templateId)
    expect(templateIds).not.toContain('pattern-natal-moon')
    expect(templateIds).not.toContain('pattern-moon-sign')
  })

  it('Given no answer either way about astrology, should keep the sky out of it', () => {
    const days = natalMoonDrivenDays('natal-moon-default', 120)
    const verdicts = detectPatterns({
      days,
      tier: 'full',
      manifestVersion: 1,
      seed: 'seed-natal-moon-default',
    })
    const templateIds = verdicts.map((v) => v.templateId)
    expect(templateIds).not.toContain('pattern-natal-moon')
    expect(templateIds).not.toContain('pattern-moon-sign')
  })
})

describe('[compareCandidateStrength]', () => {
  const candidate = (priority: number, q: number, templateId: string) => ({
    priority,
    q,
    entry: { templateId },
  })

  it('Given different priorities, should rank the higher priority first', () => {
    const ranked = [candidate(0.2, 0.01, 'b'), candidate(0.5, 0.04, 'a')].sort(compareCandidateStrength)
    expect(ranked.map((c) => c.entry.templateId)).toEqual(['a', 'b'])
  })

  it('Given equal priorities, should rank the lower q first', () => {
    const ranked = [candidate(0.4, 0.04, 'a'), candidate(0.4, 0.01, 'b')].sort(compareCandidateStrength)
    expect(ranked.map((c) => c.entry.templateId)).toEqual(['b', 'a'])
  })

  it('Given equal priority and equal q, should fall back to the templateId so the order is deterministic', () => {
    const ranked = [candidate(0.4, 0.01, 'pattern-natal-moon'), candidate(0.4, 0.01, 'pattern-moon-sign')].sort(
      compareCandidateStrength,
    )
    expect(ranked.map((c) => c.entry.templateId)).toEqual(['pattern-moon-sign', 'pattern-natal-moon'])
  })

  it('Given two fully identical candidates, should compare as equal', () => {
    expect(compareCandidateStrength(candidate(0.4, 0.01, 'a'), candidate(0.4, 0.01, 'a'))).toBe(0)
  })
})
