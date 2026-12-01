import { describe, expect, it } from 'vitest'
import { applyClaims } from './apply-claims'
import { claim, record } from './fixtures'

describe('[applyClaims]', () => {
  it('Given a confirm after recording, should set status and the user term only', () => {
    const base = record()
    const result = applyClaims(base, [claim()])
    expect(result.status).toBe('confirmed_by_user')
    expect(result.confidence.components.user).toBeCloseTo(Math.log(9), 10)
    expect({ ...result, status: base.status, confidence: base.confidence }).toEqual(base)
  })

  it('Given a confirm and its undo, should return to the unconfirmed score', () => {
    const base = record()
    const result = applyClaims(base, [claim(), claim({ id: 'claim-2', verdict: 'undo', at: '2026-10-06T00:00:00.000Z' })])
    expect(result).toEqual(base)
  })
})
