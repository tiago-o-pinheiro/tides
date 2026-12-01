import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type PageRoom } from '../lib/page-room'

const mocks = vi.hoisted(() => ({
  impact: vi.fn(async () => {}),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impact,
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { useFullPageHaptic } from './use-full-page-haptic'

const harness = (room: PageRoom) => {
  mocks.impact.mockClear()
  const Probe = (props: { room: PageRoom }) => {
    useFullPageHaptic(props.room)
    return null
  }
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { room }))
  })
  return (next: PageRoom) => act(() => renderer.update(createElement(Probe, { room: next })))
}

describe('[useFullPageHaptic]', () => {
  it('Given the page fills, should mark the moment with one light tap', () => {
    const roomBecomes = harness('nearing')

    roomBecomes('full')

    expect(mocks.impact).toHaveBeenCalledTimes(1)
    expect(mocks.impact).toHaveBeenCalledWith('light')
  })

  it('Given a page that opened already full, should stay quiet', () => {
    harness('full')

    expect(mocks.impact).not.toHaveBeenCalled()
  })

  it('Given the page stays full while the person edits, should not tap again', () => {
    const roomBecomes = harness(null)
    roomBecomes('full')
    roomBecomes('full')

    expect(mocks.impact).toHaveBeenCalledTimes(1)
  })
})
