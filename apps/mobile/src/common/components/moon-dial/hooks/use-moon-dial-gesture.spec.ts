import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useMoonDialGesture } from './use-moon-dial-gesture'

type GestureStub = {
  handlers: Record<string, (...args: unknown[]) => unknown>
  enabledWith: boolean | undefined
  onStart: (fn: (...args: unknown[]) => unknown) => GestureStub
  onUpdate: (fn: (...args: unknown[]) => unknown) => GestureStub
  onEnd: (fn: (...args: unknown[]) => unknown) => GestureStub
  onFinalize: (fn: (...args: unknown[]) => unknown) => GestureStub
  activeOffsetX: () => GestureStub
  failOffsetY: () => GestureStub
  minDistance: () => GestureStub
  minDuration: () => GestureStub
  maxDistance: () => GestureStub
  enabled: (value: boolean) => GestureStub
}

const createGestureStub = (): GestureStub => {
  const stub: GestureStub = {
    handlers: {},
    enabledWith: undefined,
    onStart: (fn) => {
      stub.handlers.onStart = fn
      return stub
    },
    onUpdate: (fn) => {
      stub.handlers.onUpdate = fn
      return stub
    },
    onEnd: (fn) => {
      stub.handlers.onEnd = fn
      return stub
    },
    onFinalize: (fn) => {
      stub.handlers.onFinalize = fn
      return stub
    },
    activeOffsetX: () => stub,
    failOffsetY: () => stub,
    minDistance: () => stub,
    minDuration: () => stub,
    maxDistance: () => stub,
    enabled: (value) => {
      stub.enabledWith = value
      return stub
    },
  }
  return stub
}

const mocks = vi.hoisted(() => ({
  fireBeadTapHaptic: vi.fn(),
  fireHoldStartHaptic: vi.fn(),
  fireHoldCompleteHaptic: vi.fn(),
  reducedMotion: false,
}))

vi.mock('./use-dial-haptics', () => ({
  useDialHaptics: () => ({
    fireBeadTapHaptic: mocks.fireBeadTapHaptic,
    fireHoldStartHaptic: mocks.fireHoldStartHaptic,
    fireHoldCompleteHaptic: mocks.fireHoldCompleteHaptic,
  }),
}))

vi.mock('react-native-gesture-handler', () => ({
  Gesture: {
    Pan: () => createGestureStub(),
    LongPress: () => createGestureStub(),
    Simultaneous: (pan: GestureStub, longPress: GestureStub) => ({ pan, longPress }),
  },
}))

vi.mock('react-native-reanimated', () => ({
  cancelAnimation: () => {},
  runOnJS:
    <Fn extends (...args: never[]) => unknown>(fn: Fn) =>
    (...args: Parameters<Fn>) =>
      fn(...args),
  useAnimatedReaction: () => {},
  useDerivedValue: (fn: () => unknown) => ({ value: fn() }),
  useReducedMotion: () => mocks.reducedMotion,
  useSharedValue: (initial: unknown) => ({ value: initial }),
  withSequence: (...values: unknown[]) => values[values.length - 1],
  withTiming: (value: unknown, _config?: unknown, callback?: (finished: boolean) => void) => {
    callback?.(true)
    return value
  },
  Easing: { bezier: () => (t: number) => t },
}))

const renderGesture = (overrides: Partial<Parameters<typeof useMoonDialGesture>[0]> = {}) => {
  let captured: ReturnType<typeof useMoonDialGesture> | undefined
  const Probe = () => {
    captured = useMoonDialGesture({
      value: null,
      beadCount: 5,
      interactive: true,
      onChange: vi.fn(),
      onHoldComplete: vi.fn(),
      ...overrides,
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured!
}

describe('[useMoonDialGesture]', () => {
  beforeEach(() => {
    mocks.fireBeadTapHaptic.mockClear()
    mocks.fireHoldStartHaptic.mockClear()
    mocks.fireHoldCompleteHaptic.mockClear()
    mocks.reducedMotion = false
  })

  it('Given no mood chosen, starting a hold should fire no haptic and do nothing', () => {
    const onHoldComplete = vi.fn()
    const { composed } = renderGesture({ value: null, onHoldComplete })
    const longPress = (composed as unknown as { longPress: GestureStub }).longPress

    act(() => {
      longPress.handlers.onStart!()
    })

    expect(mocks.fireHoldStartHaptic).not.toHaveBeenCalled()
    expect(onHoldComplete).not.toHaveBeenCalled()
  })

  it('Given a mood already chosen with full motion, starting a hold should fire the hold-start haptic', () => {
    const { composed } = renderGesture({ value: 2 })
    const longPress = (composed as unknown as { longPress: GestureStub }).longPress

    act(() => {
      longPress.handlers.onStart!()
    })

    expect(mocks.fireHoldStartHaptic).toHaveBeenCalledTimes(1)
    expect(mocks.fireHoldCompleteHaptic).toHaveBeenCalledTimes(1)
  })

  it('Given a mood already chosen with full motion, the hold-start haptic should fire before the hold-complete haptic', () => {
    const onHoldComplete = vi.fn()
    const { composed } = renderGesture({ value: 2, onHoldComplete })
    const longPress = (composed as unknown as { longPress: GestureStub }).longPress

    act(() => {
      longPress.handlers.onStart!()
    })

    const startOrder = mocks.fireHoldStartHaptic.mock.invocationCallOrder[0]!
    const completeOrder = mocks.fireHoldCompleteHaptic.mock.invocationCallOrder[0]!
    expect(startOrder).toBeLessThan(completeOrder)
  })

  it('Given a mood already chosen with reduced motion, starting a hold should fire only the hold-complete haptic', () => {
    mocks.reducedMotion = true
    const onHoldComplete = vi.fn()
    const { composed } = renderGesture({ value: 2, onHoldComplete })
    const longPress = (composed as unknown as { longPress: GestureStub }).longPress

    act(() => {
      longPress.handlers.onStart!()
    })

    expect(mocks.fireHoldStartHaptic).not.toHaveBeenCalled()
    expect(mocks.fireHoldCompleteHaptic).toHaveBeenCalledTimes(1)
    expect(onHoldComplete).toHaveBeenCalledTimes(1)
  })

  it('Given the dial is not interactive, should disable both the pan and the long-press gestures', () => {
    const { composed } = renderGesture({ interactive: false })
    const { pan, longPress } = composed as unknown as { pan: GestureStub; longPress: GestureStub }

    expect(pan.enabledWith).toBe(false)
    expect(longPress.enabledWith).toBe(false)
  })

  it('Given the dial is interactive, should enable both the pan and the long-press gestures', () => {
    const { composed } = renderGesture({ interactive: true })
    const { pan, longPress } = composed as unknown as { pan: GestureStub; longPress: GestureStub }

    expect(pan.enabledWith).toBe(true)
    expect(longPress.enabledWith).toBe(true)
  })

  it('Given the dial is not interactive, jumping to a bead should fire no haptic and leave the displayed index unchanged', () => {
    const onChange = vi.fn()
    const gesture = renderGesture({ value: 1, interactive: false, onChange })
    const displayedBefore = gesture.displayedWordIndex

    act(() => {
      gesture.handleBeadJump(0)
    })

    expect(mocks.fireBeadTapHaptic).not.toHaveBeenCalled()
    expect(onChange).not.toHaveBeenCalled()
    expect(gesture.displayedWordIndex).toBe(displayedBefore)
  })

  it('Given the dial is interactive, jumping to a bead should fire the tap haptic once and report the new index', () => {
    const onChange = vi.fn()
    const { handleBeadJump } = renderGesture({ value: 1, interactive: true, onChange })

    act(() => {
      handleBeadJump(0)
    })

    expect(mocks.fireBeadTapHaptic).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(0)
  })
})
