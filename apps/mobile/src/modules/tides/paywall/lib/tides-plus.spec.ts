import { describe, expect, it } from 'vitest'
import { shouldInviteToTidesPlus, tidesPlusRoute } from './tides-plus'

describe('[tidesPlusRoute]', () => {
  it('Given a free user, should route to the sales paywall', () => {
    expect(tidesPlusRoute(false, false)).toBe('paywall')
  })

  it('Given a store subscriber, should route to OS-managed manage', () => {
    expect(tidesPlusRoute(true, false)).toBe('manage')
  })

  it('Given a granted-trial user (premium, no store subscription), should route to the paywall — there is nothing to manage', () => {
    expect(tidesPlusRoute(true, true)).toBe('paywall')
  })

  it('Given an inconsistent trial-only flag on a non-premium user, should still route to the paywall', () => {
    expect(tidesPlusRoute(false, true)).toBe('paywall')
  })
})

describe('[shouldInviteToTidesPlus]', () => {
  it('Given a free user, should offer the invitation', () => {
    expect(shouldInviteToTidesPlus(false)).toBe(true)
  })

  it('Given a subscriber, should hide the invitation', () => {
    expect(shouldInviteToTidesPlus(true)).toBe(false)
  })
})
