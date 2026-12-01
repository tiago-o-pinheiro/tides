import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes } from '@tides/styleguide'

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

const mocks = vi.hoisted(() => ({ useHazeClearance: vi.fn() }))

vi.mock('../../../common/components', () => ({
  useHazeClearance: mocks.useHazeClearance,
}))

import { useFooterHazeClearance } from './use-footer-haze-clearance'

const LIFT = 62

const layoutEvent = (height: number) =>
  ({ nativeEvent: { layout: { height } } }) as Parameters<
    ReturnType<typeof useFooterHazeClearance>
  >[0]

const renderHook = () => {
  const captured: { current: ReturnType<typeof useFooterHazeClearance> | null } = {
    current: null,
  }
  const Probe = () => {
    captured.current = useFooterHazeClearance(LIFT)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return { captured, renderer: renderer! }
}

const lastClearance = () => mocks.useHazeClearance.mock.calls.at(-1)?.[0]

describe('[useFooterHazeClearance]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the footer has not been measured, should register no clearance', () => {
    renderHook()

    expect(lastClearance()).toBeNull()
  })

  it('Given the footer measures itself, should clear the button stack and not the falloff band', () => {
    const { captured } = renderHook()

    act(() => {
      captured.current!(layoutEvent(200))
    })

    expect(lastClearance()).toBe(LIFT + 200 - sizes.onboardingFooterFalloff)
  })

  it('Given the same height is reported twice, should keep the same clearance', () => {
    const { captured } = renderHook()

    act(() => {
      captured.current!(layoutEvent(200))
    })
    act(() => {
      captured.current!(layoutEvent(200))
    })

    expect(new Set(mocks.useHazeClearance.mock.calls.slice(1).map(([value]) => value))).toEqual(
      new Set([LIFT + 200 - sizes.onboardingFooterFalloff]),
    )
  })

  it('Given the footer grows, should follow the new height', () => {
    const { captured } = renderHook()

    act(() => {
      captured.current!(layoutEvent(200))
    })
    act(() => {
      captured.current!(layoutEvent(260))
    })

    expect(lastClearance()).toBe(LIFT + 260 - sizes.onboardingFooterFalloff)
  })
})
