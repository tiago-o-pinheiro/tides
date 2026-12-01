import { affectMap } from '@tides/styleguide'
import { createSeededRng, fnv1a, type SeededRng } from '@tides/awareness-engine'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (t: number) => t,
    cubic: (t: number) => t,
  },
}))

import { type AffectEntryRow, type MoodSlot } from './affect-map.types'
import { readAffectFrequency } from './read-affect-frequency'

const { minEntriesForField, recentEntries } = affectMap

const CASES = 600
const SEED = 'affect-frequency-golden-v1'
const DAY_MS = 86_400_000
const ORIGIN = Date.parse('2026-01-01T20:00:00.000Z')
const SLOTS: readonly MoodSlot[] = [0, 1, 2, 3, 4]
const TOTALS = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 14, 19, 20, 21, 29, 30, 31, 40, 60]
const STYLES = ['uniform', 'leaderRunnerUp', 'tiedLeaders', 'single', 'threeWayTie', 'runnerShareFloor'] as const

type Style = (typeof STYLES)[number]

const pick = <T,>(rng: SeededRng, items: readonly T[]): T => items[rng.nextInt(items.length)] as T

const chance = (rng: SeededRng, probability: number): boolean => rng.next() < probability

const shuffle = <T,>(rng: SeededRng, items: T[]): T[] => {
  for (let index = items.length - 1; index > 0; index--) {
    const swap = rng.nextInt(index + 1)
    const held = items[index] as T
    items[index] = items[swap] as T
    items[swap] = held
  }
  return items
}

const shuffledSlots = (rng: SeededRng): MoodSlot[] => shuffle(rng, [...SLOTS])

const buildSequence = (rng: SeededRng, total: number, style: Style): (MoodSlot | null)[] => {
  const placed: (MoodSlot | null)[] = []
  const slots = shuffledSlots(rng)
  const [first, second, third] = slots as [MoodSlot, MoodSlot, MoodSlot]
  const share = (ratio: number, offset: number): number =>
    Math.max(0, Math.min(total, Math.ceil(ratio * total) + offset))

  if (style === 'runnerShareFloor') {
    const floorTotal = pick(rng, [20, 21])
    for (let index = 0; index < floorTotal - 12; index++) placed.push(first)
    for (const slot of slots.slice(1)) {
      for (let index = 0; index < 3; index++) placed.push(slot)
    }
    return shuffle(rng, placed)
  }

  if (style === 'uniform') {
    for (let index = 0; index < total; index++) {
      placed.push(chance(rng, 0.08) ? null : (pick(rng, SLOTS) as MoodSlot))
    }
    return placed
  }

  let leaderCount = 0
  let runnerCount = 0
  if (style === 'leaderRunnerUp') {
    leaderCount = pick(rng, [share(0.3, -1), share(0.3, 0), 3, 2, share(0.5, 0)])
    runnerCount = pick(rng, [share(0.15, -1), share(0.15, 0), 3, 2, 1])
  } else if (style === 'tiedLeaders') {
    leaderCount = pick(rng, [2, 3, 4, share(0.3, 0)])
    runnerCount = leaderCount
  } else if (style === 'single') {
    leaderCount = total
  } else {
    leaderCount = pick(rng, [2, 3, 4])
    runnerCount = leaderCount
  }
  leaderCount = Math.min(leaderCount, total)
  runnerCount = Math.min(runnerCount, total - leaderCount)
  const thirdCount = style === 'threeWayTie' ? Math.min(leaderCount, total - leaderCount - runnerCount) : 0

  for (let index = 0; index < leaderCount; index++) placed.push(first)
  for (let index = 0; index < runnerCount; index++) placed.push(second)
  for (let index = 0; index < thirdCount; index++) placed.push(third)
  while (placed.length < total) {
    placed.push(chance(rng, 0.25) ? null : (pick(rng, [third, slots[3] as MoodSlot, slots[4] as MoodSlot]) as MoodSlot))
  }
  return shuffle(rng, placed)
}

const toRows = (rng: SeededRng, sequence: readonly (MoodSlot | null)[]): AffectEntryRow[] => {
  const sameInstantPairs = chance(rng, 0.2)
  const rows = sequence.map((slot, index) => ({
    id: `entry-${String(index).padStart(3, '0')}`,
    capturedAt: new Date(ORIGIN + (sameInstantPairs ? Math.floor(index / 2) : index) * DAY_MS).toISOString(),
    intensity: 1 + rng.nextInt(5),
    moodSlot: slot,
  }))
  return chance(rng, 0.3) ? shuffle(rng, rows) : rows
}

type GridCase = { rows: AffectEntryRow[]; style: Style; total: number }

const grid: GridCase[] = (() => {
  const rng = createSeededRng(SEED)
  return Array.from({ length: CASES }, () => {
    const total = pick(rng, TOTALS)
    const style = pick(rng, STYLES)
    return { rows: toRows(rng, buildSequence(rng, total, style)), style, total }
  })
})()

const outputs = grid.map(({ rows }) => readAffectFrequency(rows))

const EXPECTED_HASH = 3462094922

const recentCountsOf = (rows: readonly AffectEntryRow[]): number[] => {
  const chronological = [...rows].sort((a, b) => {
    const left = Date.parse(a.capturedAt)
    const right = Date.parse(b.capturedAt)
    if (left === right) return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
    return left - right
  })
  const placed = chronological
    .map((row) => row.moodSlot)
    .filter((slot): slot is MoodSlot => slot !== null && slot !== undefined)
    .slice(-recentEntries)
  return SLOTS.map((slot) => placed.filter((value) => value === slot).length)
}

describe('[readAffectFrequency golden]', () => {
  it('Given the seeded grid, should cover at least 400 cases', () => {
    expect(grid.length).toBeGreaterThanOrEqual(400)
  })

  it('Given the seeded grid, should reach every sentence kind', () => {
    const kinds = outputs.map((o) => o.sentence.kind)
    const coverage = {
      zero: kinds.filter((kind) => kind === 'zero').length,
      first: kinds.filter((kind) => kind === 'first').length,
      thin: kinds.filter((kind) => kind === 'thin').length,
      even: kinds.filter((kind) => kind === 'even').length,
      one: kinds.filter((kind) => kind === 'one').length,
      two: kinds.filter((kind) => kind === 'two').length,
      thinBelowMinimum: grid.filter(({ rows }) => rows.length > 1 && rows.length < minEntriesForField)
        .length,
      exactlyMinimum: grid.filter(({ rows }) => rows.length === minEntriesForField).length,
      thinFromLeaderCount: outputs.filter(
        (o, index) => o.sentence.kind === 'thin' && (grid[index] as GridCase).rows.length >= minEntriesForField,
      ).length,
      a11yThin: outputs.filter((o) => o.a11yKey === 'you.map.a11y.thin').length,
      a11yZero: outputs.filter((o) => o.a11yKey === 'you.map.a11y.zero').length,
      a11yPlain: outputs.filter((o) => o.a11yKey === 'you.map.a11y').length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should reach the recent-window, tie and threshold edges', () => {
    const counts = grid.map(({ rows }) => recentCountsOf(rows))
    const sortedDescending = counts.map((c) => [...c].sort((a, b) => b - a))
    const recentSizes = counts.map((c) => c.reduce((total, value) => total + value, 0))
    const coverage = {
      moreThanWindow: grid.filter(({ rows }) => rows.length > recentEntries).length,
      exactlyWindow: grid.filter(({ rows }) => rows.length === recentEntries).length,
      leaderTiedWithRunnerUp: sortedDescending.filter((c) => (c[0] as number) >= 1 && c[0] === c[1]).length,
      leaderTiedAtThree: sortedDescending.filter((c) => c[0] === 3 && c[1] === 3).length,
      threeWayTie: sortedDescending.filter((c) => (c[0] as number) >= 2 && c[0] === c[1] && c[1] === c[2])
        .length,
      zeroCountTail: counts.filter((c) => c.filter((value) => value === 0).length >= 2).length,
      leaderShareExactlyAtFloor: counts.filter((c, index) => {
        const top = Math.max(...c)
        return top >= 3 && top / (recentSizes[index] as number) === 0.3
      }).length,
      runnerShareExactlyAtFloor: sortedDescending.filter((c, index) => {
        const size = recentSizes[index] as number
        return (c[0] as number) >= 3 && (c[1] as number) >= 3 && (c[1] as number) / size === 0.15
      }).length,
      runnerUpJustUnderCount: sortedDescending.filter((c) => (c[0] as number) >= 3 && c[1] === 2).length,
      nullSlotRows: grid.filter(({ rows }) => rows.some((row) => row.moodSlot === null)).length,
      sameInstantRows: grid.filter(({ rows }) => {
        const times = rows.map((row) => row.capturedAt)
        return new Set(times).size < times.length
      }).length,
      labelStatesLit: outputs.filter((o) => o.labelStates.includes('lit')).length,
      labelStatesSecond: outputs.filter((o) => o.labelStates.includes('second')).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should keep every output byte-identical to the captured baseline', () => {
    expect(fnv1a(JSON.stringify(outputs))).toBe(EXPECTED_HASH)
  })
})
