import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => ({ FadeIn: {}, Easing: { bezier: () => () => 0 } }))

import { ENTRANCE_WINDOW_MS } from '../lib/diary-entering'
import { useEntranceWindow } from './use-entrance-window'

const seen: boolean[] = []
const Probe = ({ ready }: { ready: boolean }) => {
  seen.push(useEntranceWindow(ready))
  return null
}

describe('[useEntranceWindow]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    seen.length = 0
  })
  afterEach(() => vi.useRealTimers())

  it('Given content that has arrived, should stay open through the window and close after it', () => {
    act(() => {
      TestRenderer.create(createElement(Probe, { ready: true }))
    })
    expect(seen.at(-1)).toBe(true)

    act(() => {
      vi.advanceTimersByTime(ENTRANCE_WINDOW_MS)
    })
    expect(seen.at(-1)).toBe(false)
  })

  it('Given nothing to show yet, should keep the window open however long it waits', () => {
    act(() => {
      TestRenderer.create(createElement(Probe, { ready: false }))
    })
    act(() => {
      vi.advanceTimersByTime(ENTRANCE_WINDOW_MS * 4)
    })

    expect(seen.at(-1)).toBe(true)
  })
})
