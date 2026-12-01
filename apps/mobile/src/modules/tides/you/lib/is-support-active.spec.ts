import { describe, expect, it } from 'vitest'
import { isSupportActive } from './is-support-active'

describe('[isSupportActive]', () => {
  it('Given the session raised a concern, should be active whatever today holds', () => {
    expect(isSupportActive(true, false, null)).toBe(true)
    expect(isSupportActive(true, true, { safetyFlag: false })).toBe(true)
  })

  it('Given today’s entry is flagged and was captured today, should be active after a restart', () => {
    expect(isSupportActive(false, true, { safetyFlag: true })).toBe(true)
  })

  it('Given a flagged entry that is not today’s, should not be active', () => {
    expect(isSupportActive(false, false, { safetyFlag: true })).toBe(false)
  })

  it('Given an unflagged or missing entry and no session concern, should not be active', () => {
    expect(isSupportActive(false, true, { safetyFlag: false })).toBe(false)
    expect(isSupportActive(false, true, {})).toBe(false)
    expect(isSupportActive(false, true, null)).toBe(false)
  })
})
