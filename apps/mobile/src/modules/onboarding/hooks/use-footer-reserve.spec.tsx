import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.stubGlobal('__DEV__', false)

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

import { sizes } from '@tides/styleguide'
import { resolveFooterReserve } from '../lib/resolve-footer-reserve'
import { useFooterReserve } from './use-footer-reserve'

type Api = ReturnType<typeof useFooterReserve>

const renderHook = () => {
  const captured: { current: Api | null } = { current: null }
  const Probe = () => {
    captured.current = useFooterReserve()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const reportHeight = (height: number) => {
    act(() => {
      captured.current!.onFooterLayout({
        nativeEvent: { layout: { height } },
      } as Parameters<Api['onFooterLayout']>[0])
    })
  }
  return { latest: captured as { current: Api }, reportHeight }
}

describe('[useFooterReserve]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given nothing has measured itself yet, should already reserve the tallest footer shape', () => {
    expect(renderHook().latest.current.footerReserve).toBe(
      sizes.onboardingFooterReserveFloor,
    )
  })

  it('Given the footer grows past the floor, should follow its measured height', () => {
    const { latest, reportHeight } = renderHook()

    reportHeight(300)

    expect(latest.current.footerReserve).toBe(resolveFooterReserve(300))
  })

  it('Given the footer shrinks back, should let the reserve settle back to the floor', () => {
    const { latest, reportHeight } = renderHook()

    reportHeight(300)
    reportHeight(100)

    expect(latest.current.footerReserve).toBe(sizes.onboardingFooterReserveFloor)
  })
})
