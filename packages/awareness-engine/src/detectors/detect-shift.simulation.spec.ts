import { describe, expect, it } from 'vitest'
import { createSeededRng } from '../stats/seeded-rng'
import { gaussian } from '../simulation/mood-series'
import type { AwarenessEvent, SignalSpec } from '../types'
import { meetsLevel } from '../confidence/heuristic-confidence'
import { detectShift } from './detect-shift'

const DAY = 86_400_000
const asOf = '2026-10-17T12:00:00.000Z'
const asOfMs = Date.parse(asOf)
const signal: SignalSpec = { key: 'mood.weight', eventKind: 'check-in', measure: 'w', scale: { kind: 'ordinal', min: 0, max: 4 }, meaningfulDelta: 1 }

const PHI = 0.3
const SD = 0.9
const CENTRE = 1.5
const USERS = 1000
const DAYS = 30
const STEP_DAY = 14

const toOrdinal = (latent: number): number => Math.min(4, Math.max(0, Math.round(latent)))

const simulateUser = (seed: string, step: number): AwarenessEvent[] => {
  const rng = createSeededRng(seed)
  const innovation = Math.sqrt(1 - PHI * PHI)
  let state = gaussian(rng)
  const events: AwarenessEvent[] = []
  for (let age = DAYS - 1; age >= 0; age -= 1) {
    state = PHI * state + innovation * gaussian(rng)
    const lift = age < STEP_DAY ? step : 0
    events.push({
      id: `${seed}:${age}`,
      at: new Date(asOfMs - (age + 0.25) * DAY).toISOString(),
      kind: 'check-in',
      measures: { w: toOrdinal(CENTRE + SD * state + lift) },
    })
  }
  return events
}

const firingRate = (label: string, step: number, direction: 'higher' | 'lower'): number => {
  let fired = 0
  for (let user = 0; user < USERS; user += 1) {
    const result = detectShift({ events: simulateUser(`${label}:${user}`, step), signal, asOf })
    if (result !== null && result.direction === direction && meetsLevel(result.confidence, 'moderate')) fired += 1
  }
  return fired / USERS
}

describe('[detectShift simulation]', () => {
  it('Given 1000 users with no shift, should fire at moderate or above for at most 3 percent', () => {
    const rate = firingRate('null-run', 0, 'higher') + firingRate('null-run', 0, 'lower')
    console.info(`null rate (either direction): ${rate}`)
    expect(rate).toBeLessThanOrEqual(0.03)
  })

  it('Given 1000 users with a +1.35 step, should detect higher at moderate or above for over 60 percent', () => {
    const rate = firingRate('power-run', 1.35, 'higher')
    console.info(`power rate: ${rate}`)
    expect(rate).toBeGreaterThan(0.6)
  })
})
