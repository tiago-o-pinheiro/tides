import { describe, expect, it } from 'vitest'
import { analyze } from '../analyze'
import { detectShift } from '../detectors/detect-shift'
import type { AwarenessEvent, SignalSpec } from '../types'
import { signalCoverage } from './signal-coverage'

const AS_OF = '2025-03-31T12:00:00.000Z'
const AS_OF_MS = Date.parse(AS_OF)
const SPAN = 30
const DAY_MS = 86_400_000

const dayIso = (ageDays: number): string => new Date(AS_OF_MS - ageDays * DAY_MS).toISOString()

const SLEEP: SignalSpec = {
  key: 'sleep-hours',
  eventKind: 'sleep',
  measure: 'durationSec',
  scale: { kind: 'interval', min: 0, max: 100_000 },
  meaningfulDelta: 3_600,
}

const checkin = (age: number): AwarenessEvent => ({ id: `c${age}`, at: dayIso(age), kind: 'checkin', measures: { mood: 3 } })
const sleep = (age: number, durationSec: number): AwarenessEvent => ({
  id: `s${age}`,
  at: dayIso(age),
  kind: 'sleep',
  measures: { durationSec },
})

const tenDays = Array.from({ length: 10 }, (_, i) => i + 1)

describe('[signalCoverage]', () => {
  it('Given no events, should be 0', () => {
    expect(signalCoverage([], SLEEP, AS_OF_MS, SPAN)).toBe(0)
  })

  it('Given only events outside the window, should be 0', () => {
    expect(signalCoverage([checkin(40), sleep(41, 25_000)], SLEEP, AS_OF_MS, SPAN)).toBe(0)
  })

  it('Given half the active days carry sleep, should be 0.5', () => {
    const events = tenDays.flatMap((age) => (age % 2 === 0 ? [checkin(age), sleep(age + 0.1, 25_000)] : [checkin(age)]))
    expect(signalCoverage(events, SLEEP, AS_OF_MS, SPAN)).toBe(0.5)
  })

  it('Given a non-finite measure, should not count the day as covered', () => {
    const events = [checkin(1), { ...sleep(1, 0), measures: { durationSec: Number.NaN } }]
    expect(signalCoverage(events, SLEEP, AS_OF_MS, SPAN)).toBe(0)
  })

  it('Given two events of the signal on one day, should count the day once', () => {
    const events = [checkin(1), sleep(1.1, 25_000), sleep(1.2, 26_000), checkin(2)]
    expect(signalCoverage(events, SLEEP, AS_OF_MS, SPAN)).toBe(0.5)
  })

  it('Given an event exactly at asOf, should include its day', () => {
    expect(signalCoverage([checkin(0), sleep(0, 25_000)], SLEEP, AS_OF_MS, SPAN)).toBe(1)
  })

  it('Given an event exactly spanDays old, should exclude it', () => {
    expect(signalCoverage([checkin(1), sleep(1.1, 25_000), checkin(SPAN)], SLEEP, AS_OF_MS, SPAN)).toBe(1)
  })

  it('Given a localDay that differs from the date of at, should group by localDay', () => {
    const events: AwarenessEvent[] = [
      { id: 'c', at: '2025-03-30T23:30:00.000Z', kind: 'checkin', measures: { mood: 3 }, localDay: '2025-03-31' },
      { id: 's', at: '2025-03-31T01:00:00.000Z', kind: 'sleep', measures: { durationSec: 25_000 }, localDay: '2025-03-31' },
    ]
    expect(signalCoverage(events, SLEEP, AS_OF_MS, SPAN)).toBe(1)
  })

  it('Given localDay on events, should group by it', () => {
    const events: AwarenessEvent[] = [
      { ...checkin(1), localDay: '2025-03-30' },
      { ...sleep(1.1, 25_000), localDay: '2025-03-30' },
    ]
    expect(signalCoverage(events, SLEEP, AS_OF_MS, SPAN)).toBe(1)
  })
})

const shiftingNights = (coveredEvery: number): AwarenessEvent[] => {
  const events: AwarenessEvent[] = []
  for (let age = 0.5; age < 30; age += 1) {
    events.push(checkin(age))
    const recent = age < 14
    if (Math.floor(age) % coveredEvery === 0) events.push(sleep(age + 0.01, recent ? 30_000 : 22_000))
  }
  return events
}

describe('[optional coverage gate]', () => {
  const run = (signal: SignalSpec, events: AwarenessEvent[]) => detectShift({ events, signal, asOf: AS_OF })

  it('Given full coverage, should behave exactly like a non-optional signal', () => {
    const events = shiftingNights(1)
    const plain = run(SLEEP, events)
    expect(plain).not.toBeNull()
    expect(run({ ...SLEEP, optional: { minCoverage: 0.6 } }, events)).toEqual(plain)
    expect(analyze({ events, signals: [{ ...SLEEP, optional: { minCoverage: 0.6 } }], asOf: AS_OF }).observations).toEqual([plain])
  })

  it('Given coverage exactly at minCoverage, should observe', () => {
    const events = shiftingNights(2)
    const coverage = signalCoverage(events, SLEEP, AS_OF_MS, 30)
    expect(run({ ...SLEEP, optional: { minCoverage: coverage } }, events)).not.toBeNull()
  })

  it('Given coverage above minCoverage, should observe', () => {
    const events = shiftingNights(2)
    const coverage = signalCoverage(events, SLEEP, AS_OF_MS, 30)
    expect(run({ ...SLEEP, optional: { minCoverage: coverage - 0.01 } }, events)).not.toBeNull()
  })

  it('Given coverage below minCoverage, should yield no observation', () => {
    const events = shiftingNights(2)
    const coverage = signalCoverage(events, SLEEP, AS_OF_MS, 30)
    const gated = { ...SLEEP, optional: { minCoverage: coverage + 0.01 } }
    expect(run(SLEEP, events)).not.toBeNull()
    expect(run(gated, events)).toBeNull()
    expect(analyze({ events, signals: [gated], asOf: AS_OF }).observations).toEqual([])
  })

  it('Given recent nights fully covered but the baseline sparse, should judge coverage over the whole window', () => {
    const events: AwarenessEvent[] = []
    for (let age = 0.5; age < 30; age += 1) {
      events.push(checkin(age))
      const recent = age < 14
      if (recent || Math.floor(age) % 3 === 0) events.push(sleep(age + 0.01, recent ? 30_000 : 22_000))
    }
    expect(signalCoverage(events, SLEEP, AS_OF_MS, 30)).toBeLessThan(0.8)
    expect(run({ ...SLEEP, optional: { minCoverage: 0.8 } }, events)).toBeNull()
    expect(run({ ...SLEEP, optional: { minCoverage: 0.5 } }, events)).not.toBeNull()
  })

  it('Given no active days, should yield no observation', () => {
    expect(run({ ...SLEEP, optional: { minCoverage: 0 } }, [])).toBeNull()
  })

  it('Given a day whose only event is another kind carrying the same measure name, should not count it as covered', () => {
    const foreign: AwarenessEvent = { id: 'f1', at: dayIso(1), kind: 'checkin', measures: { durationSec: 30_000 } }
    expect(signalCoverage([foreign], SLEEP, AS_OF_MS, 30)).toBe(0)
  })
})
