import { describe, expect, it, vi } from 'vitest'
import { deriveNotifyToggleState } from './derive-notify-toggle-state'

vi.mock('./use-notify-prefs', () => ({}))

describe('[deriveNotifyToggleState]', () => {
  it('Given the wish is off, should render plain regardless of permission', () => {
    expect(deriveNotifyToggleState(false, 'blocked', true)).toEqual({
      blocked: false,
      stateNote: null,
    })
  })

  it('Given permission is granted, should render plain even if the wish is on', () => {
    expect(deriveNotifyToggleState(true, 'granted', true)).toEqual({
      blocked: false,
      stateNote: null,
    })
  })

  it('Given prefs have not loaded yet, should never flash a divergence signal', () => {
    expect(deriveNotifyToggleState(true, 'blocked', false)).toEqual({
      blocked: false,
      stateNote: null,
    })
  })

  it('Given permission is unknown (Expo Go / module unavailable), should render plain', () => {
    expect(deriveNotifyToggleState(true, 'unknown', true)).toEqual({
      blocked: false,
      stateNote: null,
    })
  })

  it('Given the wish is on and permission is askable, should render the pending state', () => {
    expect(deriveNotifyToggleState(true, 'askable', true)).toEqual({
      blocked: true,
      stateNote: 'you.notifications.state.pending',
    })
  })

  it('Given the wish is on and permission is blocked, should render the blocked state', () => {
    expect(deriveNotifyToggleState(true, 'blocked', true)).toEqual({
      blocked: true,
      stateNote: 'you.notifications.state.blocked',
    })
  })
})
