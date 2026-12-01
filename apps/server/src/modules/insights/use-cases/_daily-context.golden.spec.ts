import { describe, expect, it } from 'vitest'
import { createSeededRng, fnv1a, type SeededRng } from '@tides/awareness-engine'
import {
  computePattern,
  computeSinceLast,
  skyExtrasFor,
  type DailyCurrentEntry,
  type DailyCurrentSnapshot,
  type DailyHistoryRow,
  type DailyHistorySnapshot,
} from './_daily-context'
import { mindsetTimeOfDayFromZone } from './_mindset-prompt'

const CASES = 600
const SEED = 'daily-context-golden-v1'
const DAY_MS = 86_400_000
const MINUTE_MS = 60_000

const BASE_DATES = [
  '2026-03-14T14:00:00.000Z',
  '2026-06-20T09:30:00.000Z',
  '2026-09-12T21:15:00.000Z',
  '2026-10-05T03:45:00.000Z',
  '2026-02-10T17:00:00.000Z',
]
const ZONES = ['Europe/Madrid', 'America/Sao_Paulo', 'Not/AZone', undefined] as const
const DESCRIPTORS = ['calm', 'Calm', ' calm ', 'restless', 'heavy', '', '   ', 'steady', 'RESTLESS']
const WEATHER_CODES = [0, 1, 2, 3, 45, 51, 61, 63, 71, 80, 95, null]
const KEYWORD_POOL = ['work', 'sleep', 'rain', 'ab', 'mother', 'Work ', 'travel']
const AGE_DAYS = [-1, 0, 1, 2, 3.25, 5.5, 7.75, 9, 10, 20.4, 30, 45, 60, 61, 90]
const AGE_JITTER_MS = [0, 0, 0, -1, 1]
const TEMP_DELTAS = [-5, -4, -3.9, -3, 0, 3, 3.9, 4, 5]
const PRESSURE_DELTAS = [-9, -2, -1, 0, 1, 2, 9]
const SUNSET_DRIFTS = [0, 9, 10, 11, -9, -10, -11, 719, 720, 721, -719, -720, -721]

const pick = <T,>(rng: SeededRng, items: readonly T[]): T => items[rng.nextInt(items.length)] as T

const chance = (rng: SeededRng, probability: number): boolean => rng.next() < probability

const buildCurrentSnapshot = (rng: SeededRng, capturedAt: Date): DailyCurrentSnapshot | null => {
  if (chance(rng, 0.1)) return null
  const sunsetAt = chance(rng, 0.85)
    ? new Date(capturedAt.getTime() + (rng.nextInt(600) - 300) * MINUTE_MS)
    : null
  return {
    temperatureC: chance(rng, 0.9) ? 5 + rng.nextInt(20) : null,
    weatherCode: pick(rng, WEATHER_CODES),
    pressureHpa: chance(rng, 0.9) ? 1000 + rng.nextInt(30) : null,
    sunsetAt,
    sunriseAt: chance(rng, 0.5) ? new Date(capturedAt.getTime() - 6 * 3_600_000) : null,
    apparentTemperatureC: chance(rng, 0.8) ? 4 + rng.nextInt(20) : null,
    windSpeedMs: chance(rng, 0.8) ? rng.nextInt(12) : null,
    isReplayFetched: pick(rng, [false, false, false, null, true]),
  }
}

const buildRowSnapshot = (
  rng: SeededRng,
  current: DailyCurrentSnapshot | null,
): DailyHistorySnapshot | null => {
  if (chance(rng, 0.12)) return null
  const baseTemp = current?.temperatureC ?? 15
  const basePressure = current?.pressureHpa ?? 1013
  const baseSunset = current?.sunsetAt ?? new Date('2026-01-01T18:00:00.000Z')
  return {
    temperatureC: chance(rng, 0.9) ? baseTemp + pick(rng, TEMP_DELTAS) : null,
    weatherCode: pick(rng, WEATHER_CODES),
    pressureHpa: chance(rng, 0.85) ? basePressure + pick(rng, PRESSURE_DELTAS) : null,
    sunsetAt: chance(rng, 0.8)
      ? new Date(baseSunset.getTime() - pick(rng, SUNSET_DRIFTS) * MINUTE_MS)
      : null,
    isReplayFetched: pick(rng, [false, false, false, null, true]),
  }
}

const buildReflection = (rng: SeededRng): string =>
  Array.from({ length: rng.nextInt(4) }, () => pick(rng, KEYWORD_POOL).trim()).join(' ')

const buildKeywords = (rng: SeededRng): unknown => {
  const roll = rng.nextInt(10)
  if (roll === 0) return null
  if (roll === 1) return 'work'
  return Array.from({ length: rng.nextInt(4) }, () =>
    chance(rng, 0.1) ? 42 : pick(rng, KEYWORD_POOL),
  )
}

type GridCase = {
  current: DailyCurrentEntry
  rows: DailyHistoryRow[]
  partOfDay: 'morning' | 'afternoon' | 'evening' | 'night'
  clientTimeZone: string | undefined
}

const RICH_AGE_DAYS = [0, 0.5, 1, 2, 3]

const buildCase = (rng: SeededRng): GridCase => {
  const monthRich = chance(rng, 0.3)
  const capturedAt = new Date(pick(rng, BASE_DATES))
  const snapshot = buildCurrentSnapshot(rng, capturedAt)
  const current: DailyCurrentEntry = {
    capturedAt,
    localDayKey: chance(rng, 0.7) ? capturedAt.toISOString().slice(0, 10) : null,
    descriptor: pick(rng, DESCRIPTORS),
    moodSlot: null,
    intensity: 1 + rng.nextInt(5),
    reflection: monthRich ? pick(rng, ['work sleep', 'work', 'sleep work travel']) : buildReflection(rng),
    weatherSnapshot: snapshot,
  }

  const rowCount = pick(rng, [0, 1, 2, 3, 3, 4, 4, 5, 6])
  const rows: DailyHistoryRow[] = []
  for (let index = 0; index < rowCount; index++) {
    const tied = rows.length > 0 && chance(rng, 0.15)
    const rowCapturedAt = tied
      ? new Date((rows[rng.nextInt(rows.length)] as DailyHistoryRow).capturedAt.getTime())
      : new Date(
          capturedAt.getTime() -
            (monthRich
              ? pick(rng, RICH_AGE_DAYS)
              : chance(rng, 0.75)
                ? pick(rng, AGE_DAYS)
                : rng.next() * 70) *
              DAY_MS -
            pick(rng, AGE_JITTER_MS),
        )
    rows.push({
      capturedAt: rowCapturedAt,
      localDayKey: chance(rng, 0.7) ? rowCapturedAt.toISOString().slice(0, 10) : null,
      descriptor: chance(rng, 0.4) ? current.descriptor : pick(rng, DESCRIPTORS),
      moodSlot: null,
      intensity: 1 + rng.nextInt(5),
      reflection: monthRich && chance(rng, 0.8) ? pick(rng, ['work sleep', 'work', 'sleep']) : buildReflection(rng),
      weatherSnapshot: buildRowSnapshot(rng, snapshot),
      memoryFact: monthRich && chance(rng, 0.8)
        ? { keywords: pick(rng, [['work', 'sleep'], ['work'], ['sleep', 'ab']]) }
        : chance(rng, 0.8)
          ? { keywords: buildKeywords(rng) }
          : null,
    })
  }

  const clientTimeZone = pick(rng, ZONES)
  const partOfDay = chance(rng, 0.7)
    ? ((clientTimeZone ? mindsetTimeOfDayFromZone(capturedAt, clientTimeZone) : null) ?? 'morning')
    : pick(rng, ['morning', 'afternoon', 'evening', 'night'] as const)
  return { current, rows, partOfDay, clientTimeZone }
}

const grid = (() => {
  const rng = createSeededRng(SEED)
  return Array.from({ length: CASES }, () => buildCase(rng))
})()

const outputs = grid.map(({ current, rows, partOfDay, clientTimeZone }) => ({
  sinceLast: computeSinceLast(current, rows),
  skyExtras: skyExtrasFor(current, rows),
  patternWithZone: computePattern(current, rows, { clientTimeZone, partOfDay }),
  patternWithoutZone: computePattern(current, rows, { partOfDay }),
}))

const EXPECTED_HASH = 749006431

const count = (predicate: (index: number) => boolean): number =>
  outputs.reduce((total, _, index) => total + (predicate(index) ? 1 : 0), 0)

describe('[daily-context golden]', () => {
  it('Given the seeded grid, should cover at least 400 cases', () => {
    expect(grid.length).toBeGreaterThanOrEqual(400)
  })

  it('Given the seeded grid, should reach every branch of computeSinceLast', () => {
    const results = outputs.map((output) => output.sinceLast)
    const coverage = {
      nullResult: results.filter((r) => r === null).length,
      temperature: results.filter((r) => r?.temperatureDeltaC != null).length,
      condition: results.filter((r) => r?.conditionChange != null).length,
      sunsetDrift: results.filter((r) => r?.sunsetDrift != null).length,
      sunsetDriftNegative: results.filter((r) => (r?.sunsetDrift?.minutes ?? 0) < 0).length,
      onlyTemperature: results.filter(
        (r) => r && r.temperatureDeltaC !== null && !r.conditionChange && !r.sunsetDrift,
      ).length,
      onlyCondition: results.filter(
        (r) => r && r.temperatureDeltaC === null && r.conditionChange && !r.sunsetDrift,
      ).length,
      onlySunset: results.filter(
        (r) => r && r.temperatureDeltaC === null && !r.conditionChange && r.sunsetDrift,
      ).length,
      distinctDaysAgo: new Set(results.map((r) => r?.daysAgo)).size,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should reach every branch of skyExtrasFor', () => {
    const results = outputs.map((output) => output.skyExtras)
    const coverage = {
      untrustedOrMissingCurrent: results.filter((r) => r === null).length,
      pressureDelta: results.filter((r) => r !== null && r.pressureDeltaHpa !== null).length,
      noPressureDelta: results.filter((r) => r !== null && r.pressureDeltaHpa === null).length,
      negativeDelta: results.filter((r) => (r?.pressureDeltaHpa ?? 0) < 0).length,
      positiveDelta: results.filter((r) => (r?.pressureDeltaHpa ?? 0) > 0).length,
      untrustedCurrent: grid.filter((c) => c.current.weatherSnapshot?.isReplayFetched === true).length,
      untrustedRows: grid.filter((c) =>
        c.rows.some((row) => row.weatherSnapshot?.isReplayFetched === true),
      ).length,
      tiedCapturedAt: grid.filter((c) => {
        const times = c.rows.map((row) => row.capturedAt.getTime())
        return new Set(times).size < times.length
      }).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should reach every branch of computePattern', () => {
    const withZone = outputs.map((output) => output.patternWithZone)
    const withoutZone = outputs.map((output) => output.patternWithoutZone)
    const coverage = {
      nullWithZone: withZone.filter((p) => p === null).length,
      nullWithoutZone: withoutZone.filter((p) => p === null).length,
      sameWord: withZone.filter((p) => p?.sameWord != null).length,
      alsoPartOfDay: withZone.filter((p) => p?.sameWord?.alsoPartOfDay != null).length,
      sameWordNoPartOfDay: withZone.filter(
        (p) => p?.sameWord != null && p.sameWord.alsoPartOfDay === null,
      ).length,
      alsoCondition: withZone.filter((p) => p?.sameWord?.alsoCondition != null).length,
      sameWordNoCondition: withZone.filter(
        (p) => p?.sameWord != null && p.sameWord.alsoCondition === null,
      ).length,
      sameWordWithoutZone: withoutZone.filter((p) => p?.sameWord != null).length,
      partOfDayWithoutZone: withoutZone.filter((p) => p?.sameWord?.alsoPartOfDay != null).length,
      trendMore: withZone.filter((p) => p?.intensityTrend === 'more').length,
      trendLess: withZone.filter((p) => p?.intensityTrend === 'less').length,
      trendNone: withZone.filter((p) => p !== null && p.intensityTrend === null).length,
      monthKeyword: withZone.filter((p) => p?.monthKeyword != null).length,
      noMonthKeyword: withZone.filter((p) => p !== null && p.monthKeyword === null).length,
      blankDescriptor: grid.filter((c) => c.current.descriptor.trim() === '').length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      if (branch === 'partOfDayWithoutZone') {
        expect(hits, branch).toBe(0)
        continue
      }
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
    expect(count((index) => withZone[index] !== null && withZone[index]?.sameWord === null)).toBeGreaterThan(5)
  })

  it('Given the seeded grid, should keep every output byte-identical to the captured baseline', () => {
    expect(fnv1a(JSON.stringify(outputs))).toBe(EXPECTED_HASH)
  })
})
