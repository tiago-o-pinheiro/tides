import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration, easing } from '@tides/styleguide'

const { timings } = vi.hoisted(() => ({ timings: [] as unknown[] }))

vi.mock('react-native', () => ({}))

vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  return {
    useSharedValue: (initial: number) => useRef({ value: initial }).current,
    useAnimatedStyle: (fn: () => unknown) => fn(),
    withTiming: (toValue: number, config: unknown) => {
      timings.push(config)
      return toValue
    },
    Easing: { bezier: () => (progress: number) => progress },
  }
})

import { useFocusHairline } from './use-focus-hairline'

const mount = () => {
  let api: ReturnType<typeof useFocusHairline>
  const Probe = () => {
    api = useFocusHairline({})
    return null
  }
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Probe))
  })
  return {
    api: () => api,
    rerender: () => {
      act(() => {
        tree.update(createElement(Probe))
      })
    },
  }
}

describe('[useFocusHairline]', () => {
  it('Given a tap into the field, should ramp the sage layer in rather than recolour the resting rule', () => {
    const probe = mount()

    expect(probe.api().focusStyle).toEqual({ opacity: 0 })

    act(() => {
      probe.api().handleFocus({} as never)
    })
    probe.rerender()

    expect(probe.api().focusStyle).toEqual({ opacity: 1 })
  })

  it('Given the field is left, should fade the sage layer back out', () => {
    const probe = mount()

    act(() => {
      probe.api().handleFocus({} as never)
    })
    act(() => {
      probe.api().handleBlur({} as never)
    })
    probe.rerender()

    expect(probe.api().focusStyle).toEqual({ opacity: 0 })
  })

  it('Given one field-focus curve across the app, should decelerate over the normal duration both ways', () => {
    timings.length = 0
    const probe = mount()

    act(() => {
      probe.api().handleFocus({} as never)
      probe.api().handleBlur({} as never)
    })

    expect(timings).toEqual([
      { duration: duration.normal, easing: easing.gentle },
      { duration: duration.normal, easing: easing.gentle },
    ])
  })

  it('Given a caller that also wants the event, should forward focus and blur untouched', () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    let api: ReturnType<typeof useFocusHairline>
    const Probe = () => {
      api = useFocusHairline({ onFocus, onBlur })
      return null
    }
    act(() => {
      TestRenderer.create(createElement(Probe))
    })

    const event = {} as never
    act(() => {
      api!.handleFocus(event)
      api!.handleBlur(event)
    })

    expect(onFocus).toHaveBeenCalledWith(event)
    expect(onBlur).toHaveBeenCalledWith(event)
  })
})
