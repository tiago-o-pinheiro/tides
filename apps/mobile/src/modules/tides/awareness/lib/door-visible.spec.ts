import { describe, expect, it } from 'vitest'
import { type Models } from '@tides/models'
import { hasCheckedIn, isAwarenessDoorVisible, isAwarenessInvitable } from './door-visible'

const view = (enabled: boolean): Models.AwarenessView => ({
  impressions: [],
  setAside: [],
  echoes: null,
  enabled,
  consent: enabled ? 'granted' : 'never-chosen',
  offerable: true,
})

describe('[isAwarenessDoorVisible]', () => {
  it('Given an enabled view and a check-in, should show the door before anything has settled', () => {
    expect(isAwarenessDoorVisible(view(true), true)).toBe(true)
  })

  it('Given an enabled view and no check-in, should show no door', () => {
    expect(isAwarenessDoorVisible(view(true), false)).toBe(false)
  })

  it('Given a view the server switched off, should show no door', () => {
    expect(isAwarenessDoorVisible(view(false), true)).toBe(false)
  })

  it('Given a view that did not load, should show no door', () => {
    expect(isAwarenessDoorVisible(null, true)).toBe(false)
    expect(isAwarenessDoorVisible(undefined, true)).toBe(false)
  })
})

describe('[hasCheckedIn]', () => {
  it('Given an entry on the map, should count as checked in', () => {
    expect(hasCheckedIn(1, null)).toBe(true)
  })

  it('Given an entry only in the Journey cache, should count as checked in', () => {
    expect(hasCheckedIn(0, [{}])).toBe(true)
  })

  it('Given neither, should not', () => {
    expect(hasCheckedIn(0, null)).toBe(false)
    expect(hasCheckedIn(0, [])).toBe(false)
  })
})

describe('[isAwarenessInvitable]', () => {
  const facts = {
    offerable: true as boolean | undefined,
    consent: 'never-chosen' as Models.AwarenessConsentStanding | undefined,
    hasCheckedIn: true,
    dismissed: false,
  }

  it('Given offerable, never-chosen, checked in and not dismissed, should invite', () => {
    expect(isAwarenessInvitable(facts)).toBe(true)
  })

  it('Given no consent recorded yet, should read it as never-chosen', () => {
    expect(isAwarenessInvitable({ ...facts, consent: undefined })).toBe(true)
  })

  it.each(['granted', 'withdrawn'] as const)('Given consent %s, should not invite', (consent) => {
    expect(isAwarenessInvitable({ ...facts, consent })).toBe(false)
  })

  it('Given not offerable or unknown, should not invite', () => {
    expect(isAwarenessInvitable({ ...facts, offerable: false })).toBe(false)
    expect(isAwarenessInvitable({ ...facts, offerable: undefined })).toBe(false)
  })

  it('Given no check-in, should not invite', () => {
    expect(isAwarenessInvitable({ ...facts, hasCheckedIn: false })).toBe(false)
  })

  it('Given the invitation was dismissed, should not invite', () => {
    expect(isAwarenessInvitable({ ...facts, dismissed: true })).toBe(false)
  })
})
