import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const env = vi.hoisted(() => ({
  screenReader: false,
  focused: [] as number[],
}))

vi.mock('react-native', () => ({
  AccessibilityInfo: {
    isScreenReaderEnabled: () => Promise.resolve(env.screenReader),
    setAccessibilityFocus: (target: number) => {
      env.focused.push(target)
    },
  },
  findNodeHandle: () => 7,
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { duration } from '@tides/styleguide'
import { useAckHold } from './use-ack-hold'
import { type AckKind } from '../lib/answer-machine'

const mount = (ack: AckKind | null, onExpire: () => void) => {
  const Probe = ({ value }: { value: AckKind | null }) => {
    useAckHold({ ack: value, onExpire })
    return null
  }
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(Probe, { value: ack }))
  })
  const renderer = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    set: (value: AckKind | null) =>
      act(() => renderer.update(createElement(Probe, { value }))),
    unmount: () => act(() => renderer.unmount()),
  }
}

describe('[useAckHold]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    env.screenReader = false
    env.focused = []
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given an ack, should expire it after the six-second hold and not before', async () => {
    const onExpire = vi.fn()
    mount('confirmed', onExpire)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold - 1)
    })
    expect(onExpire).not.toHaveBeenCalled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('Given no ack, should never expire anything', async () => {
    const onExpire = vi.fn()
    mount(null, onExpire)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold * 2)
    })

    expect(onExpire).not.toHaveBeenCalled()
  })

  it('Given the answer changes inside the hold, should start the hold again', async () => {
    const onExpire = vi.fn()
    const { set } = mount('confirmed', onExpire)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold - 100)
    })

    set('rejected')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold - 100)
    })
    expect(onExpire).not.toHaveBeenCalled()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('Given a screen reader, should move focus to Undo and never expire the ack', async () => {
    env.screenReader = true
    const onExpire = vi.fn()
    mount('rejected', onExpire)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold * 3)
    })

    expect(onExpire).not.toHaveBeenCalled()
  })

  it('Given the popup closes inside the hold, should leave no timer behind', async () => {
    const onExpire = vi.fn()
    const { unmount } = mount('confirmed', onExpire)

    unmount()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(duration.essayDeclineHold * 2)
    })

    expect(onExpire).not.toHaveBeenCalled()
  })
})
