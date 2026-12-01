import { describe, expect, it } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { usePopupSubject } from './use-popup-subject'

const impression = (key: string): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-01' },
  state: 'unverified',
  group: 'shifting',
})

const harness = () => {
  let state: ReturnType<typeof usePopupSubject> | null = null
  const Probe = () => {
    state = usePopupSubject()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => state!
}

describe('[usePopupSubject]', () => {
  it('Given nothing has opened, should hold no subject and be closed', () => {
    expect(harness()().subject).toEqual({ impression: null, openId: 0, visible: false })
  })

  it('Given a card opens, should hold that impression, be visible and number the opening', () => {
    const read = harness()

    act(() => read().openFor(impression('a')))

    expect(read().subject).toEqual({ impression: impression('a'), openId: 1, visible: true })
  })

  it('Given a close, should hide the popup but keep the impression so the sheet can leave gently', () => {
    const read = harness()
    act(() => read().openFor(impression('a')))

    act(() => read().close())

    expect(read().subject).toEqual({ impression: impression('a'), openId: 1, visible: false })
  })

  it('Given a second opening, should number it afresh so the answer state starts clean', () => {
    const read = harness()
    act(() => read().openFor(impression('a')))
    act(() => read().close())

    act(() => read().openFor(impression('a')))

    expect(read().subject.openId).toBe(2)
  })
})
