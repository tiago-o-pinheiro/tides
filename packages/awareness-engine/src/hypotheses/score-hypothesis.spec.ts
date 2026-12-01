import { describe, expect, it } from 'vitest'
import { claim, record } from './fixtures'
import { foldClaims } from './fold-claims'
import { scoreHypothesis, statusOf } from './score-hypothesis'

const KEY = 'shift:mood.weight:higher'
const NONE = { verdict: 'none' } as const
const PRIOR = Math.log(0.3 / 0.7)

describe('[scoreHypothesis]', () => {
  it('Given a fresh strong shift, should be moderate at the worked value', () => {
    const h = record({ evidence: [{ id: 'event:a', weight: 0.8 * Math.log(6) }] })
    const confidence = scoreHypothesis(h, NONE)
    expect(confidence.logit).toBeCloseTo(PRIOR + 0.8 * Math.log(6), 10)
    expect(confidence.logit).toBeCloseTo(0.5861, 4)
    expect(confidence.probability).toBeCloseTo(0.6425, 4)
    expect(confidence.level).toBe('moderate')
  })

  it('Given a fresh moderate shift, should be low', () => {
    const h = record({ evidence: [{ id: 'event:a', weight: 0.8 * Math.log(3) }] })
    const confidence = scoreHypothesis(h, NONE)
    expect(confidence.logit).toBeCloseTo(0.0316, 4)
    expect(confidence.level).toBe('low')
  })

  it('Given a contradiction and unseen days past grace, should report positive magnitudes and subtract them', () => {
    const h = record({ evidence: [], contradictions: 1, unseenActiveDays: 17 })
    const { components, logit } = scoreHypothesis(h, NONE)
    expect(components.conflict).toBeCloseTo(1.5, 10)
    expect(components.age).toBeCloseTo(0.5, 10)
    expect(logit).toBeCloseTo(PRIOR - 1.5 - 0.5, 10)
  })

  it('Given a very strong evidence sum, should reach the strong level', () => {
    const h = record({ evidence: [{ id: 'event:a', weight: 4 }] })
    expect(scoreHypothesis(h, NONE).level).toBe('strong')
  })

  it('Given a confirm, should add the user term', () => {
    const h = record({ evidence: [] })
    const verdict = foldClaims([claim()], KEY)
    expect(scoreHypothesis(h, verdict).components.user).toBeCloseTo(Math.log(9), 10)
  })
})

describe('[statusOf]', () => {
  const confirmAt = (at: string) => ({ verdict: 'confirm', at, claimId: 'c' }) as const

  it('Given a reject, should report rejected even for an expired record', () => {
    const h = record({ expiredAt: '2026-10-02T00:00:00.000Z' })
    expect(statusOf(h, { verdict: 'reject', at: '2026-10-05T00:00:00.000Z', claimId: 'c' })).toBe('rejected_by_user')
  })

  it('Given an expired record without a reject, should report expired', () => {
    expect(statusOf(record({ expiredAt: '2026-10-02T00:00:00.000Z' }), confirmAt('2026-10-05T00:00:00.000Z'))).toBe('expired')
  })

  it('Given a confirm older than the record, should leave it unverified', () => {
    const h = record({ recordedAt: '2026-10-07T00:00:00.000Z' })
    expect(statusOf(h, confirmAt('2026-10-05T00:00:00.000Z'))).toBe('unverified')
  })

  it('Given a confirm at or after the record, should confirm it', () => {
    const h = record({ recordedAt: '2026-10-05T00:00:00.000Z' })
    expect(statusOf(h, confirmAt('2026-10-05T00:00:00.000Z'))).toBe('confirmed_by_user')
  })

  it('Given no verdict, should be unverified', () => {
    expect(statusOf(record(), NONE)).toBe('unverified')
  })
})
