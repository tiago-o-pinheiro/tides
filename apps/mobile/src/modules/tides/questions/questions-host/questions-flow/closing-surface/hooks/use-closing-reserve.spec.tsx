import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (value: number) => value },
}))

import { sizes, spacing } from '@tides/styleguide'
import { useClosingReserve } from './use-closing-reserve'

const renderHook = (insetsBottom = 34) => {
  const current: { value: ReturnType<typeof useClosingReserve> | null } = { value: null }
  const Probe = () => {
    current.value = useClosingReserve(insetsBottom)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const reportHeight = (height: number) => {
    act(() => {
      current.value!.onFooterLayout({
        nativeEvent: { layout: { height } },
      } as Parameters<ReturnType<typeof useClosingReserve>['onFooterLayout']>[0])
    })
  }
  return { current, reportHeight }
}

describe('[useClosingReserve]', () => {
  it('Given no layout yet, should use the first-frame floor', () => {
    expect(renderHook().current.value?.footerReserve).toBe(
      sizes.questions.footerReserveClosing,
    )
  })

  it('Given a tall footer, should clear its measured height, safe area and lift by one full 32dp interval', () => {
    const { current, reportHeight } = renderHook()
    reportHeight(400)

    expect(current.value?.footerReserve).toBe(400 + 34 + spacing[7] + spacing[8])
  })

  it('Given a footer shrinks again, should return only as far as the floor', () => {
    const { current, reportHeight } = renderHook()
    reportHeight(400)
    reportHeight(100)

    expect(current.value?.footerReserve).toBe(sizes.questions.footerReserveClosing)
  })
})
