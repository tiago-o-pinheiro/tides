import { describe, expect, it } from 'vitest'
import { shouldOpenTodayFromDeepLink } from './resolve-deep-link-action'

describe('[shouldOpenTodayFromDeepLink]', () => {
  it('Given the today host, authed, and no reflection in progress, should open Today', () => {
    expect(shouldOpenTodayFromDeepLink('today', { authed: true, entryOpen: false })).toBe(true)
  })

  it('Given an unrecognised host, should ignore it regardless of guard state', () => {
    expect(shouldOpenTodayFromDeepLink('check-in', { authed: true, entryOpen: false })).toBe(false)
  })

  it('Given a null host (unparseable URL), should ignore it', () => {
    expect(shouldOpenTodayFromDeepLink(null, { authed: true, entryOpen: false })).toBe(false)
  })

  it('Given the today host while unauthenticated, should drop the intent rather than open Today', () => {
    expect(shouldOpenTodayFromDeepLink('today', { authed: false, entryOpen: false })).toBe(false)
  })

  it('Given the today host while an unsaved reflection is in progress, should ignore it — the forgiving default', () => {
    expect(shouldOpenTodayFromDeepLink('today', { authed: true, entryOpen: true })).toBe(false)
  })

  it('Given both guards fail at once, should still ignore it', () => {
    expect(shouldOpenTodayFromDeepLink('today', { authed: false, entryOpen: true })).toBe(false)
  })
})
