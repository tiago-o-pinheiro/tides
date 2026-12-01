import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useBlockedNoteFocus } from './use-blocked-note-focus'

const mocks = vi.hoisted(() => ({
  platformOS: 'ios' as 'ios' | 'android',
  setAccessibilityFocus: vi.fn(),
  findNodeHandle: vi.fn(() => 7),
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: { setAccessibilityFocus: mocks.setAccessibilityFocus },
  findNodeHandle: mocks.findNodeHandle,
  get Platform() {
    return { OS: mocks.platformOS }
  },
}))

const renderBlockedNoteFocus = (blockedLive: boolean) => {
  const Probe = ({ live }: { live: boolean }) => {
    useBlockedNoteFocus(live)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { live: blockedLive }))
  })
  return {
    rerender: (next: boolean) => {
      act(() => {
        renderer.update(createElement(Probe, { live: next }))
      })
    },
  }
}

describe('[useBlockedNoteFocus]', () => {
  beforeEach(() => {
    mocks.platformOS = 'ios'
    mocks.setAccessibilityFocus.mockClear()
    mocks.findNodeHandle.mockClear()
  })

  it('Given iOS and a live blocked swap, should dispatch VoiceOver focus to the note', () => {
    renderBlockedNoteFocus(false).rerender(true)

    expect(mocks.setAccessibilityFocus).toHaveBeenCalledWith(7)
  })

  it('Given iOS and the swap already blocked at mount, should not dispatch focus', () => {
    renderBlockedNoteFocus(false)

    expect(mocks.setAccessibilityFocus).not.toHaveBeenCalled()
  })

  it('Given Android, should never dispatch the imperative focus call — the live region carries it', () => {
    mocks.platformOS = 'android'
    renderBlockedNoteFocus(false).rerender(true)

    expect(mocks.setAccessibilityFocus).not.toHaveBeenCalled()
  })
})
