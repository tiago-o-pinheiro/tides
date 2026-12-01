import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ user: null as unknown }))

vi.mock('../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))

import { useVoiceCapability } from './use-voice-capability'

const read = () => {
  const latest: { current: ReturnType<typeof useVoiceCapability> | null } = { current: null }
  const Probe = () => {
    latest.current = useVoiceCapability()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return latest.current
}

describe('[useVoiceCapability]', () => {
  beforeEach(() => {
    mocks.user = { aiReflectionsEnabled: true, voiceTranscribeEnabled: true }
  })

  it('Given the server flag on and AI reflections on, should say cloud', () => {
    expect(read()).toBe('cloud')
  })

  it('Given AI reflections off, should say none', () => {
    mocks.user = { aiReflectionsEnabled: false, voiceTranscribeEnabled: true }
    expect(read()).toBe('none')
  })

  it('Given the server flag off for this person, should say none', () => {
    mocks.user = { aiReflectionsEnabled: true, voiceTranscribeEnabled: false }
    expect(read()).toBe('none')
  })

  it('Given no signed-in user, should say none', () => {
    mocks.user = null
    expect(read()).toBe('none')
  })
})
