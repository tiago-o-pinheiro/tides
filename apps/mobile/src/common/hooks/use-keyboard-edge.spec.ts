import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration } from '@tides/styleguide'

type KeyboardListener = (event?: { endCoordinates?: { height: number }; duration?: number | undefined }) => void

const mocks = vi.hoisted(() => ({
  os: 'ios' as 'ios' | 'android',
  listeners: new Map<string, KeyboardListener>(),
}))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.os
    },
  },
  Keyboard: {
    addListener: (name: string, listener: KeyboardListener) => {
      mocks.listeners.set(name, listener)
      return { remove: () => mocks.listeners.delete(name) }
    },
  },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { useKeyboardEdge, type KeyboardTiming } from './use-keyboard-edge'

type Edge = ReturnType<typeof useKeyboardEdge>

const harness = (os: 'ios' | 'android', timing: KeyboardTiming) => {
  mocks.os = os
  let edge!: Edge
  const Probe = () => {
    edge = useKeyboardEdge(timing)
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  const fire: (name: string, event?: Parameters<KeyboardListener>[0]) => void = (name, event) => {
    act(() => {
      mocks.listeners.get(name)?.(event)
    })
  }
  return { current: () => edge, fire }
}

beforeEach(() => {
  mocks.listeners.clear()
})

describe('[useKeyboardEdge]', () => {
  it('Given iPhone and the leading timing, should listen before the keyboard moves so what rides it can move with it', () => {
    harness('ios', 'leading')

    expect([...mocks.listeners.keys()].sort()).toEqual(['keyboardWillHide', 'keyboardWillShow'])
  })

  it('Given Android and the leading timing, should keep the settled events, the only ones Android sends', () => {
    harness('android', 'leading')

    expect([...mocks.listeners.keys()].sort()).toEqual(['keyboardDidHide', 'keyboardDidShow'])
  })

  it('Given the settled timing on iPhone, should wait for the keyboard to land', () => {
    harness('ios', 'settled')

    expect([...mocks.listeners.keys()].sort()).toEqual(['keyboardDidHide', 'keyboardDidShow'])
  })

  it('Given a keyboard event that carries its duration, should hand on its height and that duration', () => {
    const edge = harness('ios', 'leading')

    edge.fire('keyboardWillShow', { endCoordinates: { height: 336 }, duration: 250 })
    expect(edge.current()).toEqual({ keyboardHeight: 336, keyboardMs: 250 })

    edge.fire('keyboardWillHide', { endCoordinates: { height: 336 }, duration: 240 })
    expect(edge.current()).toEqual({ keyboardHeight: 0, keyboardMs: 240 })
  })

  it.each([undefined, 0])(
    'Given an event whose duration is %s, as Android sends, should fall back to 260',
    (eventDuration) => {
      const edge = harness('android', 'leading')

      edge.fire('keyboardDidShow', { endCoordinates: { height: 300 }, duration: eventDuration })

      expect(edge.current()).toEqual({ keyboardHeight: 300, keyboardMs: duration.slow })
      expect(duration.slow).toBe(260)
    },
  )
})
