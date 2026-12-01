import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  timings: [] as Array<{ toValue: number; duration: number; easing: unknown }>,
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  return {
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    useAnimatedStyle: (factory: () => Record<string, unknown>) => factory(),
    withTiming: (
      toValue: number,
      config: { duration: number; easing: unknown },
    ) => {
      mocks.timings.push({ toValue, duration: config.duration, easing: config.easing })
      return toValue
    },
  }
})

vi.mock('@tides/styleguide', () => ({
  delay: { ambient: 600 },
  duration: { fast: 120, normal: 180, gentle: 220, background: 320, expand: 400 },
  easing: { silk: 'silk', exit: 'exit', gentle: 'gentle' },
  revealTranslateY: 6,
}))

import type { QuestionsStage } from '../../../questions.types'
import { useStageExchange } from './use-stage-exchange'

const INTRO: QuestionsStage = { kind: 'intro' }
const ITEM_0: QuestionsStage = { kind: 'item', index: 0 }
const ITEM_1: QuestionsStage = { kind: 'item', index: 1 }
const CLOSING: QuestionsStage = { kind: 'closing' }

const onSettled = vi.fn()

type Args = Parameters<typeof useStageExchange>[0]

const renderExchange = (args: Args) => {
  let captured: ReturnType<typeof useStageExchange> | undefined
  const Probe = (props: Args) => {
    captured = useStageExchange(props)
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, args))
  })
  onSettled.mockClear()
  return {
    get current() {
      return captured!
    },
    rerender: (next: Args) => {
      act(() => {
        renderer.update(createElement(Probe, next))
      })
    },
  }
}

const advanceBy = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

beforeEach(() => {
  vi.useFakeTimers()
  mocks.timings = []
  onSettled.mockClear()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[useStageExchange] the surface the flow opens on', () => {
  it('Given the first render, should announce the opening surface so focus lands in the room the user can see', () => {
    const announced = vi.fn()
    act(() => {
      TestRenderer.create(
        createElement(
          (props: Args) => {
            useStageExchange(props)
            return null
          },
          { stage: INTRO, reduceMotion: false, onSettled: announced },
        ),
      )
    })

    expect(announced).toHaveBeenCalledExactlyOnceWith(INTRO)
  })

  it('Given the opening surface has been announced, should not announce it a second time on a re-render', () => {
    const announced = vi.fn()
    const Probe = (props: Args) => {
      useStageExchange(props)
      return null
    }
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(Probe, { stage: ITEM_0, reduceMotion: false, onSettled: announced }),
      )
    })
    act(() => {
      renderer.update(
        createElement(Probe, { stage: ITEM_0, reduceMotion: false, onSettled: announced }),
      )
    })

    expect(announced).toHaveBeenCalledOnce()
  })
})

describe('[useStageExchange] item to item — a cross-fade, not a sequence', () => {
  it('Given a new stage, should put the incoming surface up at once and hold the outgoing one over it while it leaves', () => {
    const exchange = renderExchange({ stage: ITEM_0, reduceMotion: false, onSettled })
    mocks.timings = []

    exchange.rerender({ stage: ITEM_1, reduceMotion: false, onSettled })

    expect(exchange.current.renderedStage).toEqual(ITEM_1)
    expect(exchange.current.outgoingStage).toEqual(ITEM_0)
    expect(mocks.timings).toEqual([
      { toValue: 0, duration: 120, easing: 'exit' },
      { toValue: 1, duration: 220, easing: 'silk' },
      { toValue: 0, duration: 220, easing: 'silk' },
    ])
  })

  it('Given the outgoing surface has faded, should take it down and leave the incoming one alone', () => {
    const exchange = renderExchange({ stage: ITEM_0, reduceMotion: false, onSettled })
    exchange.rerender({ stage: ITEM_1, reduceMotion: false, onSettled })

    advanceBy(119)
    expect(exchange.current.outgoingStage).toEqual(ITEM_0)

    advanceBy(1)
    expect(exchange.current.outgoingStage).toBeNull()
  })

  it('Given the exchange, should take duration.gentle end to end — the two surfaces overlap, they do not queue', () => {
    const exchange = renderExchange({ stage: ITEM_0, reduceMotion: false, onSettled })
    exchange.rerender({ stage: ITEM_1, reduceMotion: false, onSettled })

    advanceBy(219)
    expect(onSettled).not.toHaveBeenCalled()

    advanceBy(1)
    expect(onSettled).toHaveBeenCalledWith(ITEM_1)
  })
})

describe('[useStageExchange] the last item handing over to the closing surface', () => {
  it('Given the closing stage, should hold the arrival back by 600 ms and then take 400', () => {
    const exchange = renderExchange({ stage: ITEM_1, reduceMotion: false, onSettled })
    exchange.rerender({ stage: CLOSING, reduceMotion: false, onSettled })

    expect(mocks.timings).toEqual([{ toValue: 0, duration: 320, easing: 'exit' }])
    mocks.timings = []

    advanceBy(319)
    expect(exchange.current.outgoingStage).toEqual(ITEM_1)
    advanceBy(1)
    expect(exchange.current.outgoingStage).toBeNull()

    advanceBy(279)
    expect(mocks.timings).toEqual([])

    advanceBy(1)
    expect(mocks.timings).toEqual([
      { toValue: 1, duration: 400, easing: 'silk' },
      { toValue: 0, duration: 400, easing: 'silk' },
    ])

    advanceBy(399)
    expect(onSettled).not.toHaveBeenCalled()

    advanceBy(1)
    expect(onSettled).toHaveBeenCalledWith(CLOSING)
  })
})

describe('[useStageExchange] reduced motion', () => {
  it('Given reduced motion, should exchange on opacity alone at duration.normal, carrying no travel', () => {
    const exchange = renderExchange({ stage: INTRO, reduceMotion: true, onSettled })
    mocks.timings = []

    exchange.rerender({ stage: ITEM_0, reduceMotion: true, onSettled })

    expect(mocks.timings).toEqual([
      { toValue: 0, duration: 180, easing: 'gentle' },
      { toValue: 1, duration: 180, easing: 'gentle' },
    ])
    expect(exchange.current.stageStyle).toEqual({ opacity: 1 })
  })

  it('Given reduced motion into the closing surface, should keep the 600 ms beat — it is timing, not motion', () => {
    const exchange = renderExchange({ stage: ITEM_0, reduceMotion: true, onSettled })
    exchange.rerender({ stage: CLOSING, reduceMotion: true, onSettled })
    expect(mocks.timings).toEqual([{ toValue: 0, duration: 180, easing: 'gentle' }])
    mocks.timings = []

    advanceBy(599)
    expect(mocks.timings).toEqual([])

    advanceBy(1)
    expect(mocks.timings).toEqual([{ toValue: 1, duration: 400, easing: 'gentle' }])
  })
})
