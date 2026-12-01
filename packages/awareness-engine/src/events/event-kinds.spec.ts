import { describe, expect, it } from 'vitest'
import type { AwarenessEvent } from '../types'
import { dreamEvent, EVENT_KIND, isAiEligible } from './event-kinds'

const base = { id: 'e1', at: '2025-03-01T08:00:00.000Z', measures: {} }

describe('[dreamEvent]', () => {
  it('Given any input, should always be ineligible for AI', () => {
    const event = dreamEvent({ id: 'd1', at: base.at, localDay: '2025-03-01' })
    expect(event.kind).toBe('dream')
    expect(event.policy).toEqual({ aiEligible: false })
    expect(isAiEligible(event)).toBe(false)
  })

  it('Given the kind registry, should name sleep and dream by their stored strings', () => {
    expect(EVENT_KIND).toEqual({ sleep: 'sleep', dream: 'dream' })
  })

  it('Given no measures or labels, should carry empty measures and no labels key', () => {
    const event = dreamEvent({ id: 'd1', at: base.at, localDay: '2025-03-01' })
    expect(event.measures).toEqual({})
    expect('labels' in event).toBe(false)
  })

  it('Given labels, should carry them through', () => {
    const labels = { theme: ['water'] }
    expect(dreamEvent({ id: 'd1', at: base.at, localDay: '2025-03-01', labels }).labels).toEqual(labels)
  })
})

describe('[isAiEligible]', () => {
  it('Given a dream event forged as eligible, should still be false', () => {
    const forged = { ...base, kind: 'dream', policy: { aiEligible: true } } as AwarenessEvent
    expect(isAiEligible(forged)).toBe(false)
    expect(isAiEligible({ ...base, kind: 'dream' })).toBe(false)
  })

  it('Given sleep and check-in events, should be true', () => {
    expect(isAiEligible({ ...base, kind: 'sleep', measures: { durationSec: 25_000 } })).toBe(true)
    expect(isAiEligible({ ...base, kind: 'checkin', measures: { mood: 3 } })).toBe(true)
  })

  it('Given a non-dream event with aiEligible false, should be false', () => {
    expect(isAiEligible({ ...base, kind: 'checkin', policy: { aiEligible: false } })).toBe(false)
  })

  it('Given a non-dream event with aiEligible true, should be true', () => {
    expect(isAiEligible({ ...base, kind: 'checkin', policy: { aiEligible: true } })).toBe(true)
  })
})
