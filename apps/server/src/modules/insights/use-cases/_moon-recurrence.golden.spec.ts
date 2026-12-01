import { describe, expect, it } from 'vitest'
import { createSeededRng, fnv1a, type SeededRng } from '@tides/awareness-engine'
import {
  lunarStationAt,
  lunarStationInstantsBack,
  resolveCurrentLunarStation,
  STATION_ATTACH_MAX_DAYS,
  type CurrentLunarStation,
} from '@tides/astro'
import {
  deriveMoonRecurrence,
  MOON_RECURRENCE_WINDOW_DAYS,
  type MoonRecurrenceEntry,
} from './_moon-recurrence'

const CASES = 600
const SEED = 'moon-recurrence-golden-v1'
const DAY_MS = 86_400_000
const HOUR_MS = 3_600_000
const SCAN_START = Date.parse('2025-01-01T00:00:00Z')
const SCAN_END = Date.parse('2026-10-01T00:00:00Z')
const MAX_INSTANTS = Math.ceil(MOON_RECURRENCE_WINDOW_DAYS / 29) + 1

type Vantage = { now: Date; current: CurrentLunarStation; instants: string[] }

const scanVantages = (): Vantage[] => {
  const found = new Map<string, Vantage>()
  for (let at = SCAN_START; at < SCAN_END; at += 12 * HOUR_MS) {
    const now = new Date(at)
    const current = resolveCurrentLunarStation(now)
    if (current === null) continue
    const key = `${current.station}:${current.instant}`
    if (found.has(key)) continue
    const instants = lunarStationInstantsBack({
      station: current.station,
      fromInstant: current.instant,
      notBefore: new Date(now.getTime() - MOON_RECURRENCE_WINDOW_DAYS * DAY_MS),
      maxInstants: MAX_INSTANTS,
    })
    found.set(key, { now, current, instants })
  }
  return [...found.values()]
}

const VANTAGES = scanVantages()

const ATTACH_OFFSET_DAYS = [0, 0.05, -0.05, 0.3, -0.3, 0.6, -0.6, 1, -1, 1.09, -1.09, 1.4, -1.4]
const REACH_EDGE_OFFSET_MS = [
  STATION_ATTACH_MAX_DAYS * DAY_MS,
  -STATION_ATTACH_MAX_DAYS * DAY_MS,
  STATION_ATTACH_MAX_DAYS * DAY_MS - 1,
  -STATION_ATTACH_MAX_DAYS * DAY_MS + 1,
  STATION_ATTACH_MAX_DAYS * DAY_MS + 1,
  -STATION_ATTACH_MAX_DAYS * DAY_MS - 1,
  2 * DAY_MS,
  -2 * DAY_MS,
]
const MOOD_PROFILES = ['above', 'above', 'below', 'below', 'median', 'mixed', 'onStep', 'random'] as const

const pick = <T,>(rng: SeededRng, items: readonly T[]): T => items[rng.nextInt(items.length)] as T

const chance = (rng: SeededRng, probability: number): boolean => rng.next() < probability

type Tally = {
  inReachAccepted: number
  inReachRejectedByPhase: number
  outsideReach: number
  equalDistancePairs: number
  duplicateInstanceEntries: number
}

const tally: Tally = {
  inReachAccepted: 0,
  inReachRejectedByPhase: 0,
  outsideReach: 0,
  equalDistancePairs: 0,
  duplicateInstanceEntries: 0,
}

const stationIntensity = (
  rng: SeededRng,
  profile: (typeof MOOD_PROFILES)[number],
  fillerIntensity: number,
): number => {
  if (profile === 'above') return Math.min(5, fillerIntensity + 1 + rng.nextInt(2))
  if (profile === 'below') return Math.max(1, fillerIntensity - 1 - rng.nextInt(2))
  if (profile === 'median') return fillerIntensity
  if (profile === 'onStep') return pick(rng, [fillerIntensity + 1, fillerIntensity - 1])
  if (profile === 'mixed') return 1 + rng.nextInt(5)
  return 1 + rng.nextInt(5)
}

const registerPlacement = (station: CurrentLunarStation['station'], instantMs: number, at: Date) => {
  const distance = Math.abs(at.getTime() - instantMs)
  if (distance > STATION_ATTACH_MAX_DAYS * DAY_MS) tally.outsideReach += 1
  else if (lunarStationAt(at) === station) tally.inReachAccepted += 1
  else tally.inReachRejectedByPhase += 1
}

const buildEntries = (rng: SeededRng, vantage: Vantage): MoonRecurrenceEntry[] => {
  const entries: MoonRecurrenceEntry[] = []
  let serial = 0
  const add = (capturedAt: Date, intensity: number, safetyFlag = false) => {
    entries.push({ id: `e${serial++}`, capturedAt, intensity, hasMood: true, safetyFlag })
  }

  const fillerBase = pick(rng, [2, 3, 3, 4])
  const fillerCount = pick(rng, [0, 1, 2, 3, 4, 5, 6, 7, 8])
  for (let index = 0; index < fillerCount; index++) {
    const at = new Date(vantage.now.getTime() - (1 + rng.nextInt(55)) * DAY_MS - rng.nextInt(24) * HOUR_MS)
    add(at, chance(rng, 0.8) ? fillerBase : 1 + rng.nextInt(5), chance(rng, 0.05))
  }

  const profile = pick(rng, MOOD_PROFILES)
  for (let index = 0; index < vantage.instants.length; index++) {
    if (!chance(rng, 0.75)) continue
    const instantMs = new Date(vantage.instants[index] as string).getTime()
    const placements = pick(rng, [1, 1, 1, 2, 3])
    const offsets: number[] = []
    for (let slot = 0; slot < placements; slot++) {
      offsets.push(
        chance(rng, 0.2)
          ? pick(rng, REACH_EDGE_OFFSET_MS)
          : pick(rng, ATTACH_OFFSET_DAYS) * DAY_MS + (chance(rng, 0.3) ? rng.nextInt(3_600_000) : 0),
      )
    }
    if (placements === 2 && chance(rng, 0.3)) {
      const magnitude = pick(rng, ATTACH_OFFSET_DAYS.map((day) => Math.abs(day)).filter((d) => d > 0)) * DAY_MS
      offsets[0] = magnitude
      offsets[1] = -magnitude
      tally.equalDistancePairs += 1
    }
    if (placements === 2 && chance(rng, 0.1)) {
      offsets[1] = offsets[0] as number
    }
    if (placements >= 2) tally.duplicateInstanceEntries += 1
    for (const offset of offsets) {
      const at = new Date(instantMs + offset)
      registerPlacement(vantage.current.station, instantMs, at)
      add(at, stationIntensity(rng, profile, fillerBase), chance(rng, 0.03))
    }
  }

  for (let index = entries.length - 1; index > 0; index--) {
    const swap = rng.nextInt(index + 1)
    const held = entries[index] as MoonRecurrenceEntry
    entries[index] = entries[swap] as MoonRecurrenceEntry
    entries[swap] = held
  }
  return entries
}

const grid = (() => {
  const rng = createSeededRng(SEED)
  return Array.from({ length: CASES }, () => {
    const vantage = pick(rng, VANTAGES)
    const sparse = chance(rng, 0.08)
    return {
      vantage,
      entries: sparse
        ? Array.from({ length: rng.nextInt(2) }, (_, index) => ({
            id: `s${index}`,
            capturedAt: new Date(vantage.now.getTime() - (index + 3) * DAY_MS),
            intensity: 1 + rng.nextInt(5),
            hasMood: true,
            safetyFlag: false,
          }))
        : buildEntries(rng, vantage),
      lunarPatternActive: chance(rng, 0.08),
      anyPatternActive: chance(rng, 0.08),
      resurfacingEnabled: chance(rng, 0.92),
      moodClauseRetired: chance(rng, 0.05),
    }
  })
})()

const outputs = grid.map(({ vantage, ...rest }) =>
  deriveMoonRecurrence({ now: vantage.now, current: vantage.current, ...rest }),
)

const EXPECTED_HASH = 2559712599

describe('[deriveMoonRecurrence golden]', () => {
  it('Given the seeded grid, should cover at least 400 cases over real station instants', () => {
    expect(grid.length).toBeGreaterThanOrEqual(400)
    expect(VANTAGES.length).toBeGreaterThanOrEqual(8)
    expect(new Set(VANTAGES.map((v) => v.current.station)).size).toBe(4)
  })

  it('Given the seeded grid, should reach every branch of the station attachment', () => {
    for (const [branch, hits] of Object.entries(tally)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
    const coverage = {
      belowFloor: outputs.filter((o) => o.priorInstanceCount === 0 && o.medianIntensity === null).length,
      oneInstance: outputs.filter((o) => o.priorInstanceCount === 1).length,
      twoInstances: outputs.filter((o) => o.priorInstanceCount === 2).length,
      threeOrMore: outputs.filter((o) => o.priorInstanceCount >= 3).length,
      missedLunations: outputs.filter((o) => o.missedLunations > 0).length,
      safetyFlaggedInput: grid.filter((c) => c.entries.some((e) => e.safetyFlag)).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should reach every recurrence, mood and suppression outcome', () => {
    const coverage = {
      recurrenceTrue: outputs.filter((o) => o.eligible.recurrence).length,
      recurrenceFalse: outputs.filter((o) => !o.eligible.recurrence).length,
      moodTrue: outputs.filter((o) => o.eligible.mood).length,
      moodFalse: outputs.filter((o) => !o.eligible.mood).length,
      moodSideAbove: outputs.filter((o) => o.moodSide === 'above').length,
      moodSideBelow: outputs.filter((o) => o.moodSide === 'below').length,
      moodSideNullWithInstances: outputs.filter((o) => o.moodSide === null && o.priorInstanceCount > 0)
        .length,
      halfStepMedian: outputs.filter((o) => o.medianIntensity !== null && o.medianIntensity % 1 !== 0)
        .length,
      eclipseSuppressed: outputs.filter((o) => o.suppressed.eclipse).length,
      eclipseClear: outputs.filter((o) => !o.suppressed.eclipse).length,
      lunarPatternSuppressed: outputs.filter((o) => o.suppressed.lunarPattern).length,
      anyPatternSuppressed: outputs.filter((o) => o.suppressed.anyPattern).length,
      resurfacingOff: outputs.filter((o) => o.suppressed.resurfacingOff).length,
      moodClauseRetired: outputs.filter((o) => o.suppressed.moodClauseRetired).length,
      moodBlockedOnlyByFloor: outputs.filter(
        (o) => o.eligible.recurrence && o.moodSide !== null && o.priorInstanceCount === 2,
      ).length,
    }
    for (const [branch, hits] of Object.entries(coverage)) {
      expect(hits, branch).toBeGreaterThanOrEqual(5)
    }
  })

  it('Given the seeded grid, should keep every output byte-identical to the captured baseline', () => {
    expect(fnv1a(JSON.stringify(outputs))).toBe(EXPECTED_HASH)
  })
})
