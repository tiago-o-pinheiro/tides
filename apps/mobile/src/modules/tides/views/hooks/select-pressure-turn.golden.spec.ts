import { describe, expect, it } from 'vitest'
import { createSeededRng, fnv1a, type SeededRng } from '@tides/awareness-engine'
import {
  PRESSURE_TURN_HPA_THRESHOLD,
  selectPressureTurn,
  type PressureTurnEntry,
} from './select-pressure-turn'

const CASES = 600
const SEED = 'pressure-turn-golden-v1'
const DAY_MS = 86_400_000

const LATEST_AGE_MS = [
  -DAY_MS,
  -1,
  0,
  1,
  0.25 * DAY_MS,
  0.5 * DAY_MS,
  DAY_MS - 1,
  DAY_MS,
  DAY_MS + 1,
  1.5 * DAY_MS,
  3 * DAY_MS,
]
const GAP_MS = [
  0,
  1,
  0.5 * DAY_MS,
  DAY_MS,
  2 * DAY_MS - 1,
  2 * DAY_MS,
  2 * DAY_MS + 1,
  3 * DAY_MS,
  10 * DAY_MS,
]
const DELTAS = [
  -2 * PRESSURE_TURN_HPA_THRESHOLD,
  -PRESSURE_TURN_HPA_THRESHOLD - 0.1,
  -PRESSURE_TURN_HPA_THRESHOLD,
  -PRESSURE_TURN_HPA_THRESHOLD + 0.1,
  -1,
  0,
  1,
  PRESSURE_TURN_HPA_THRESHOLD - 0.1,
  PRESSURE_TURN_HPA_THRESHOLD,
  PRESSURE_TURN_HPA_THRESHOLD + 0.1,
  2 * PRESSURE_TURN_HPA_THRESHOLD,
]

const pick = <T,>(rng: SeededRng, items: readonly T[]): T => items[rng.nextInt(items.length)] as T

const chance = (rng: SeededRng, probability: number): boolean => rng.next() < probability

type GridCase = { now: Date; entries: PressureTurnEntry[] }

const buildCase = (rng: SeededRng): GridCase => {
  const now = new Date(2026, rng.nextInt(12), 1 + rng.nextInt(28), 12, 0, 0, 0)
  const nowMs = now.getTime()
  const latestAt = nowMs - pick(rng, LATEST_AGE_MS)
  const basePressure = 990 + rng.nextInt(40)
  const entries: PressureTurnEntry[] = [
    {
      capturedAt: new Date(latestAt).toISOString(),
      pressureHpa: chance(rng, 0.1) ? null : basePressure,
    },
  ]
  let previousAt = latestAt
  const extra = pick(rng, [0, 1, 1, 1, 2, 3, 4])
  for (let index = 0; index < extra; index++) {
    const tied = chance(rng, 0.15)
    previousAt = tied ? previousAt : previousAt - pick(rng, GAP_MS)
    entries.push({
      capturedAt: new Date(previousAt).toISOString(),
      pressureHpa: chance(rng, 0.2) ? null : basePressure - pick(rng, DELTAS),
    })
  }
  for (let index = entries.length - 1; index > 0; index--) {
    const swap = rng.nextInt(index + 1)
    const held = entries[index] as PressureTurnEntry
    entries[index] = entries[swap] as PressureTurnEntry
    entries[swap] = held
  }
  return { now, entries }
}

const grid = (() => {
  const rng = createSeededRng(SEED)
  return Array.from({ length: CASES }, () => buildCase(rng))
})()

const outputs = grid.map(({ now, entries }) => selectPressureTurn({ entries, now }))

const EXPECTED_HASH = 323654898

describe('[selectPressureTurn golden]', () => {
  it('Given the seeded grid, should cover at least 400 cases', () => {
    expect(grid.length).toBeGreaterThanOrEqual(400)
  })

  it('Given the seeded grid, should reach every outcome and each gate', () => {
    const DAY = DAY_MS
    const withPressure = (entries: PressureTurnEntry[]) =>
      entries
        .filter((entry) => entry.pressureHpa !== null)
        .sort((one, other) => Date.parse(other.capturedAt) - Date.parse(one.capturedAt))
    const pairOf = (c: GridCase): readonly [PressureTurnEntry, PressureTurnEntry] | null => {
      const sorted = withPressure(c.entries)
      return sorted.length >= 2 ? [sorted[0] as PressureTurnEntry, sorted[1] as PressureTurnEntry] : null
    }
    const coverage = {
      falling: outputs.filter((o) => o?.direction === 'falling').length,
      rising: outputs.filter((o) => o?.direction === 'rising').length,
      silent: outputs.filter((o) => o === null).length,
      fewerThanTwoWithPressure: grid.filter((c) => pairOf(c) === null).length,
      nullPressureSkipped: grid.filter((c) => c.entries.some((e) => e.pressureHpa === null)).length,
      latestInFuture: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && c.now.getTime() - Date.parse(pair[0].capturedAt) < 0
      }).length,
      latestExactlyAtAgeCeiling: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && c.now.getTime() - Date.parse(pair[0].capturedAt) === DAY
      }).length,
      latestTooOld: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && c.now.getTime() - Date.parse(pair[0].capturedAt) > DAY
      }).length,
      gapExactlyAtCeiling: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && Date.parse(pair[0].capturedAt) - Date.parse(pair[1].capturedAt) === 2 * DAY
      }).length,
      gapTooWide: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && Date.parse(pair[0].capturedAt) - Date.parse(pair[1].capturedAt) > 2 * DAY
      }).length,
      tiedLatestTimes: grid.filter((c) => {
        const pair = pairOf(c)
        return pair !== null && pair[0].capturedAt === pair[1].capturedAt
      }).length,
      deltaExactlyAtThreshold: grid.filter((c) => {
        const pair = pairOf(c)
        return (
          pair !== null &&
          Math.abs((pair[0].pressureHpa as number) - (pair[1].pressureHpa as number)) ===
            PRESSURE_TURN_HPA_THRESHOLD
        )
      }).length,
      deltaJustUnderThreshold: grid.filter((c) => {
        const pair = pairOf(c)
        return (
          pair !== null &&
          Math.abs(Math.abs((pair[0].pressureHpa as number) - (pair[1].pressureHpa as number)) -
            (PRESSURE_TURN_HPA_THRESHOLD - 0.1)) < 1e-9
        )
      }).length,
      distinctKeys: new Set(outputs.map((o) => o?.key).filter(Boolean)).size,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      if (branch === 'distinctKeys') {
        expect(hits, branch).toBe(6)
        continue
      }
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should keep every output byte-identical to the captured baseline', () => {
    expect(fnv1a(JSON.stringify(outputs))).toBe(EXPECTED_HASH)
  })
})
