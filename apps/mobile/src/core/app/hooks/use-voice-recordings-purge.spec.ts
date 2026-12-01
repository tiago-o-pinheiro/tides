import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ purge: vi.fn(async () => {}) }))

vi.mock('../../../modules/voice', () => ({ purgeVoiceRecordings: mocks.purge }))

import { useVoiceRecordingsPurge } from './use-voice-recordings-purge'

describe('[useVoiceRecordingsPurge]', () => {
  it('Given the app starting, should delete every kept voice recording once, so a force-closed retry file never survives', () => {
    const Probe = () => {
      useVoiceRecordingsPurge()
      return null
    }
    act(() => {
      TestRenderer.create(createElement(Probe))
    })

    expect(mocks.purge).toHaveBeenCalledTimes(1)
  })
})
