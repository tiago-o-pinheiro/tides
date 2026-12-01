import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const listeners = vi.hoisted(() => ({ change: [] as ((next: string) => void)[] }))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, handler: (next: string) => void) => {
      listeners.change.push(handler)
      return {
        remove: () => {
          listeners.change = listeners.change.filter((entry) => entry !== handler)
        },
      }
    },
  },
}))

import {
  clearCandidatePassword,
  readCandidatePassword,
  setCandidatePassword,
} from '../lib/candidate-password-hold'
import { useHeldCandidatePassword } from './use-held-candidate-password'

const HELD = 'a-long-enough-one'

const announce = (next: string) => {
  act(() => {
    for (const handler of [...listeners.change]) handler(next)
  })
}

const mount = () => {
  let latest: string | null = null
  const Probe = () => {
    latest = useHeldCandidatePassword()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => latest
}

describe('[useHeldCandidatePassword]', () => {
  beforeEach(() => {
    listeners.change = []
    clearCandidatePassword()
  })

  it('Given a password set on Create, should hand it to the screen that needs it', () => {
    setCandidatePassword(HELD)

    expect(mount()()).toBe(HELD)
  })

  it('Given the app is backgrounded, should let the password go and say so, rather than keep it to save a field', () => {
    setCandidatePassword(HELD)
    const held = mount()

    announce('background')

    expect(held()).toBeNull()
    expect(readCandidatePassword()).toBeNull()
  })

  it('Given a call banner or a pulled-down notification, should not mistake an inactive moment for a backgrounding', () => {
    setCandidatePassword(HELD)
    const held = mount()

    announce('inactive')
    expect(held()).toBe(HELD)

    announce('active')
    expect(held()).toBe(HELD)
    expect(readCandidatePassword()).toBe(HELD)
  })
})
