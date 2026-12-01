import { describe, expect, it } from 'vitest'
import { reconcilePremium } from './reconcile-premium'

describe('[reconcilePremium]', () => {
  it('Given server premium and no SDK entitlement, should be premium (server canonical positive)', () => {
    expect(reconcilePremium(true, false)).toBe(true)
  })

  it('Given no server premium but an active SDK entitlement, should be premium (optimistic bridge)', () => {
    expect(reconcilePremium(false, true)).toBe(true)
  })

  it('Given neither source premium, should not be premium', () => {
    expect(reconcilePremium(false, false)).toBe(false)
  })

  it('Given both sources premium, should be premium', () => {
    expect(reconcilePremium(true, true)).toBe(true)
  })
})
