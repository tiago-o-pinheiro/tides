import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  calls: [] as Array<{ toValue: number; config: { duration: number; easing: unknown } }>,
  backPressHandler: null as (() => boolean) | null,
  sharedValues: [] as Array<{ value: unknown }>,
}))

vi.mock('react-native', () => ({
  useWindowDimensions: () => ({ height: 800 }),
  Keyboard: { dismiss: () => {} },
  BackHandler: {
    addEventListener: (_event: string, handler: () => boolean) => {
      mocks.backPressHandler = handler
      return { remove: () => {} }
    },
  },
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('react-native-gesture-handler', () => ({}))

vi.mock('../../../../common/hooks/use-modal-drag-dismiss', () => ({
  useModalDragDismiss: () => ({}),
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: unknown }
  return {
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => Record<string, unknown>) => factory(),
    useAnimatedScrollHandler: (fn: (event: unknown) => void) => fn,
    useSharedValue: (initial: unknown) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) {
        ref.current = { value: initial }
        mocks.sharedValues.push(ref.current)
      }
      return ref.current
    },
    withTiming: (
      toValue: number,
      config: { duration: number; easing: unknown },
      callback?: (finished: boolean) => void,
    ) => {
      mocks.calls.push({ toValue, config })
      callback?.(true)
      return toValue
    },
  }
})

vi.mock('@tides/styleguide', () => ({
  duration: { normal: 180, stage: 420, background: 320 },
  easing: { silk: 'silk-curve', exit: 'exit-curve', gentle: 'gentle-curve' },
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import { useSettingsSurface } from './use-settings-surface'

type Args = Parameters<typeof useSettingsSurface>[0]

const renderSurface = (args: Args) => {
  let captured: ReturnType<typeof useSettingsSurface> | undefined
  const Probe = (props: Args) => {
    captured = useSettingsSurface(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
  return {
    get result() {
      return captured!
    },
    rerender: (next: Args) => {
      act(() => {
        renderer.update(createElement(Probe, next))
      })
    },
  }
}

const baseArgs = (overrides: Partial<Args> = {}): Args => ({
  onClose: () => {},
  target: 'list',
  detailIsRoot: false,
  closeDetail: vi.fn(),
  listNativeGesture: {} as never,
  ...overrides,
})

beforeEach(() => {
  mocks.calls = []
  mocks.reduceMotion = false
  mocks.backPressHandler = null
  mocks.sharedValues = []
})

describe('[useSettingsSurface] entering — opacity and translateY share one timing', () => {
  it('Given the surface mounts, both channels should arrive on stage 420 / silk', () => {
    renderSurface(baseArgs())

    expect(mocks.calls).toEqual([
      { toValue: 1, config: { duration: 420, easing: 'silk-curve' } },
      { toValue: 0, config: { duration: 420, easing: 'silk-curve' } },
    ])
  })

  it('Given reduced motion, should animate opacity alone at duration.normal / easing.gentle and rest translateY at 0 (defect 2)', () => {
    mocks.reduceMotion = true
    const hook = renderSurface(baseArgs())
    hook.rerender(baseArgs())

    expect(mocks.calls).toEqual([
      { toValue: 1, config: { duration: 180, easing: 'gentle-curve' } },
    ])
    expect(hook.result.surfaceStyle.transform).toEqual([{ translateY: 0 }])
  })
})

describe('[useSettingsSurface] dismiss — background 320 / exit, both channels', () => {
  it('Given dismiss is called, both channels should depart on the same timing', () => {
    const hook = renderSurface(baseArgs())
    mocks.calls = []

    act(() => {
      hook.result.dismiss()
    })

    expect(mocks.calls).toEqual([
      { toValue: 0, config: { duration: 320, easing: 'exit-curve' } },
      { toValue: 800, config: { duration: 320, easing: 'exit-curve' } },
    ])
  })
})

describe('[useSettingsSurface] hardware back — routed by target (intent), never by the lagging stagePhase (defect 1)', () => {
  it('Given target is list, back press should dismiss the whole surface', () => {
    const onClose = vi.fn()
    renderSurface(baseArgs({ onClose, target: 'list' }))

    act(() => {
      mocks.backPressHandler?.()
    })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given target is detail — as it already is for the ~180ms of forward phase 1, before stagePhase catches up — back press should close the detail and never dismiss the surface (device-confirmed regression)', () => {
    const onClose = vi.fn()
    const closeDetail = vi.fn()
    renderSurface(baseArgs({ onClose, target: 'detail', detailIsRoot: false, closeDetail }))

    act(() => {
      mocks.backPressHandler?.()
    })

    expect(closeDetail).toHaveBeenCalledTimes(1)
    expect(onClose).not.toHaveBeenCalled()
  })

  it('Given target is detail and detailIsRoot is true, back press should dismiss the whole surface', () => {
    const onClose = vi.fn()
    const closeDetail = vi.fn()
    renderSurface(baseArgs({ onClose, target: 'detail', detailIsRoot: true, closeDetail }))

    act(() => {
      mocks.backPressHandler?.()
    })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(closeDetail).not.toHaveBeenCalled()
  })

  it('Given target is list — as it already is for the ~220ms close-phase-2 window, before the mounted route clears — back press should dismiss the surface, not swallow the gesture', () => {
    const onClose = vi.fn()
    const closeDetail = vi.fn()
    renderSurface(baseArgs({ onClose, target: 'list', detailIsRoot: false, closeDetail }))

    act(() => {
      mocks.backPressHandler?.()
    })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(closeDetail).not.toHaveBeenCalled()
  })
})

describe('[useSettingsSurface] drag-to-dismiss gating — keyed on target, not the lagging stagePhase (defect 1)', () => {
  it('Given target is detail from first render, drag should start disabled and the detail flagged open', () => {
    renderSurface(baseArgs({ target: 'detail' }))

    const [isDetailOpen, dragEnabled] = [mocks.sharedValues[4]!, mocks.sharedValues[5]!]
    expect(isDetailOpen.value).toBe(true)
    expect(dragEnabled.value).toBe(false)
  })

  it('Given target flips to detail on a later render — the ~180ms open-phase-1 window — drag should disable immediately, not wait for stagePhase', () => {
    const hook = renderSurface(baseArgs({ target: 'list' }))
    const [isDetailOpen, dragEnabled] = [mocks.sharedValues[4]!, mocks.sharedValues[5]!]
    expect(dragEnabled.value).toBe(true)

    hook.rerender(baseArgs({ target: 'detail' }))

    expect(isDetailOpen.value).toBe(true)
    expect(dragEnabled.value).toBe(false)
  })
})
