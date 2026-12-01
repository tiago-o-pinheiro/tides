import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useDialHaptics } from './use-dial-haptics'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(async () => {}),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

const renderHook = () => {
  let captured: ReturnType<typeof useDialHaptics> | undefined
  const Probe = () => {
    captured = useDialHaptics()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useDialHaptics]', () => {
  it('Given a bead tap, should fire a light haptic', () => {
    const { fireBeadTapHaptic } = renderHook()

    fireBeadTapHaptic()

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given a hold start, should fire a light haptic', () => {
    const { fireHoldStartHaptic } = renderHook()

    fireHoldStartHaptic()

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given a hold complete, should fire a light haptic', () => {
    const { fireHoldCompleteHaptic } = renderHook()

    fireHoldCompleteHaptic()

    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })
})
