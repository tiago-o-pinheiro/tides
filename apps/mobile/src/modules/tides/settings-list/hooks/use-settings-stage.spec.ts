import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  queued: [] as Array<(finished: boolean) => void>,
  lastSharedValue: null as { value: number } | null,
}))

vi.mock('react-native-reanimated', () => {
  type Driven = { value: number }
  const interpolate = (
    value: number,
    input: readonly [number, number],
    output: readonly [number, number],
  ) => {
    const [inMin, inMax] = input
    const [outMin, outMax] = output
    const t = Math.min(1, Math.max(0, (value - inMin) / (inMax - inMin)))
    return outMin + t * (outMax - outMin)
  }
  return {
    Extrapolation: { CLAMP: 'clamp' },
    interpolate,
    runOnJS:
      <Args extends unknown[]>(fn: (...args: Args) => void) =>
      (...args: Args) =>
        fn(...args),
    useAnimatedStyle: (factory: () => Record<string, unknown>) => ({
      get opacity() {
        return factory().opacity as number
      },
      get transform() {
        return factory().transform
      },
    }),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      mocks.lastSharedValue = ref.current
      return ref.current
    },
    withTiming: (
      toValue: number,
      _config: unknown,
      callback?: (finished: boolean) => void,
    ) => {
      if (callback) mocks.queued.push(callback)
      return toValue
    },
    withSequence: (...values: number[]) => values[values.length - 1],
  }
})

vi.mock('@tides/styleguide', () => ({
  duration: { normal: 180, gentle: 220 },
  easing: { exit: (t: number) => t, silk: (t: number) => t, gentle: (t: number) => t },
  revealTranslateY: 6,
}))

vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => mocks.reduceMotion,
}))

import {
  detailStageOpacity,
  detailStageTranslateY,
  listStageOpacity,
  listStageTranslateY,
  useSettingsStage,
} from './use-settings-stage'

const hasWorkletDirective = (fn: (...args: never[]) => unknown): boolean =>
  fn.toString().slice(0, 40).includes('worklet')

const flushNextStep = (finished = true) => {
  act(() => {
    mocks.queued.shift()?.(finished)
  })
}

const renderStage = (initialDetail?: { kind: 'name' | 'email' }) => {
  let captured: ReturnType<typeof useSettingsStage> | undefined
  const Probe = () => {
    captured = useSettingsStage(initialDetail ? { initialDetail } : {})
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  return {
    get hook() {
      return captured!
    },
    rerender: () => {
      act(() => {
        renderer.update(createElement(Probe))
      })
    },
  }
}

describe('[useSettingsStage] the four interpolation helpers are worklets', () => {
  it('should each carry the \'worklet\' directive — required to run inside useAnimatedStyle on the UI thread', () => {
    expect(hasWorkletDirective(listStageOpacity)).toBe(true)
    expect(hasWorkletDirective(listStageTranslateY)).toBe(true)
    expect(hasWorkletDirective(detailStageOpacity)).toBe(true)
    expect(hasWorkletDirective(detailStageTranslateY)).toBe(true)
  })
})

describe('[useSettingsStage] the double-exposure invariant', () => {
  it('Given any progress value between 0 and 1, list and detail should never both be non-zero', () => {
    for (let stage = 0; stage <= 1; stage += 0.01) {
      const list = listStageOpacity(stage)
      const detail = detailStageOpacity(stage)
      expect(list === 0 || detail === 0).toBe(true)
    }
  })

  it('Given stage is exactly at the crossing (0.5), both layers should read zero', () => {
    expect(listStageOpacity(0.5)).toBe(0)
    expect(detailStageOpacity(0.5)).toBe(0)
  })

  it('Given stage is 0, the list should be fully opaque and the detail fully transparent', () => {
    expect(listStageOpacity(0)).toBe(1)
    expect(detailStageOpacity(0)).toBe(0)
  })

  it('Given stage is 1, the detail should be fully opaque and the list fully transparent', () => {
    expect(listStageOpacity(1)).toBe(0)
    expect(detailStageOpacity(1)).toBe(1)
  })

  it('Given stage sits mid-crossing (0.25 / 0.75), listStyle and detailStyle read through the hook should stay disjoint', () => {
    mocks.queued = []
    const stage = renderStage()

    mocks.lastSharedValue!.value = 0.25
    expect(stage.hook.stage.listStyle.opacity).toBeCloseTo(0.5)
    expect(stage.hook.stage.detailStyle.opacity).toBe(0)

    mocks.lastSharedValue!.value = 0.75
    expect(stage.hook.stage.listStyle.opacity).toBe(0)
    expect(stage.hook.stage.detailStyle.opacity).toBeCloseTo(0.5)
  })
})

describe('[useSettingsStage] opening a detail from the list', () => {
  it('Given openDetail is called, should mount the route immediately, hidden until the crossing', () => {
    mocks.queued = []
    const stage = renderStage()

    act(() => {
      stage.hook.openDetail({ kind: 'name' })
    })

    expect(stage.hook.detail).toEqual({ kind: 'name' })
    expect(stage.hook.stagePhase).toBe('list')
  })

  it('Given openDetail is called, target should flip to detail synchronously, before stagePhase catches up at the crossing (defect 1)', () => {
    mocks.queued = []
    const stage = renderStage()

    act(() => {
      stage.hook.openDetail({ kind: 'name' })
    })

    expect(stage.hook.target).toBe('detail')
    expect(stage.hook.stagePhase).toBe('list')
  })

  it('Given the crossing completes, should flip stagePhase to detail and gate pointer events there', () => {
    mocks.queued = []
    const stage = renderStage()

    act(() => {
      stage.hook.openDetail({ kind: 'name' })
    })
    flushNextStep()
    stage.rerender()

    expect(stage.hook.stagePhase).toBe('detail')
  })

  it('Given a second openDetail while already on the detail stage, should swap content without replaying the stage animation', () => {
    mocks.queued = []
    const stage = renderStage()

    act(() => {
      stage.hook.openDetail({ kind: 'name' })
    })
    flushNextStep()
    stage.rerender()
    expect(stage.hook.stagePhase).toBe('detail')

    act(() => {
      stage.hook.openDetail({ kind: 'email' })
    })

    expect(stage.hook.detail).toEqual({ kind: 'email' })
    expect(mocks.queued).toHaveLength(0)
  })
})

describe('[useSettingsStage] closing a detail — the back transition has something to fade', () => {
  it('Given closeDetail is called, the route should still be mounted through the crossing (defect 1)', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })
    expect(stage.hook.stagePhase).toBe('detail')

    act(() => {
      stage.hook.closeDetail()
    })

    expect(stage.hook.detail).toEqual({ kind: 'name' })
  })

  it('Given closeDetail is called, target should flip to list synchronously, while stagePhase and the mounted route still read detail (defect 1)', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })

    act(() => {
      stage.hook.closeDetail()
    })

    expect(stage.hook.target).toBe('list')
    expect(stage.hook.stagePhase).toBe('detail')
    expect(stage.hook.detail).toEqual({ kind: 'name' })
  })

  it('Given closeDetail is called while already at rest on the list, should be a no-op — no animation, nothing to interrupt', () => {
    mocks.queued = []
    const stage = renderStage()
    expect(stage.hook.target).toBe('list')

    act(() => {
      stage.hook.closeDetail()
    })

    expect(mocks.queued).toHaveLength(0)
    expect(stage.hook.stagePhase).toBe('list')
    expect(stage.hook.detail).toBeNull()
  })

  it('Given the crossing completes on close, stagePhase should flip to list while the route is still mounted', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })

    act(() => {
      stage.hook.closeDetail()
    })
    flushNextStep()
    stage.rerender()

    expect(stage.hook.stagePhase).toBe('list')
    expect(stage.hook.detail).toEqual({ kind: 'name' })
  })

  it('Given the whole close sequence completes, the route should clear only then (defect 1)', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })

    act(() => {
      stage.hook.closeDetail()
    })
    flushNextStep()
    stage.rerender()
    flushNextStep()
    stage.rerender()

    expect(stage.hook.detail).toBeNull()
  })

  it('Given a phase-1 callback fires as cancelled (finished=false), should neither flip stagePhase nor clear rendered', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })

    act(() => {
      stage.hook.closeDetail()
    })
    flushNextStep(false)
    stage.rerender()

    expect(stage.hook.stagePhase).toBe('detail')
    expect(stage.hook.detail).toEqual({ kind: 'name' })
  })

  it('Given openDetail is called mid-close (a row tapped during close phase 1), the new route should take over and stay mounted (defect 1)', () => {
    mocks.queued = []
    const stage = renderStage({ kind: 'name' })

    act(() => {
      stage.hook.closeDetail()
    })
    expect(stage.hook.target).toBe('list')

    act(() => {
      stage.hook.openDetail({ kind: 'email' })
    })
    expect(stage.hook.target).toBe('detail')
    expect(stage.hook.detail).toEqual({ kind: 'email' })
    // openDetail must have queued its own forward sequence rather than
    // treating the in-flight close as "already on detail" and no-opping —
    // the close's two callbacks plus this one's own make three.
    expect(mocks.queued).toHaveLength(3)

    // the superseded close sequence's own two callbacks arrive as cancelled,
    // exactly as real reanimated fires an interrupted withTiming
    flushNextStep(false)
    stage.rerender()
    flushNextStep(false)
    stage.rerender()

    // the new open sequence's own callback completes normally
    flushNextStep(true)
    stage.rerender()

    expect(stage.hook.stagePhase).toBe('detail')
    expect(stage.hook.detail).toEqual({ kind: 'email' })
  })
})
