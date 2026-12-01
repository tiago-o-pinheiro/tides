import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest'
import { createElement, Fragment, type ReactElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { AmbientMotionProvider, useAmbientMotion } from './ambient-motion'

const layoutEffectMocks = vi.hoisted(() => ({ calls: 0 }))

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>()
  return {
    ...actual,
    useLayoutEffect: (...args: Parameters<typeof actual.useLayoutEffect>) => {
      layoutEffectMocks.calls += 1
      return actual.useLayoutEffect(...args)
    },
  }
})

const mocks = vi.hoisted(() => ({
  addEventListener: vi.fn(),
  currentState: 'active' as string,
}))

vi.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return mocks.currentState
    },
    addEventListener: mocks.addEventListener,
  },
  Platform: { OS: 'ios', Version: 18 },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (t: number) => t,
    inOut: (fn: unknown) => fn,
    sin: (t: number) => t,
    out: (fn: unknown) => fn,
    linear: (t: number) => t,
  },
}))

const FREEZE_DELAY_MS = 600

const captureChangeHandler = (): ((status: string) => void) => {
  const call = mocks.addEventListener.mock.calls.at(-1)
  if (!call) throw new Error('AppState change listener was never registered')
  return call[1] as (status: string) => void
}

const changeAppState = (status: string) => {
  mocks.currentState = status
  captureChangeHandler()(status)
}

const Probe = ({ onAwake }: { onAwake: (awake: boolean) => void }) => {
  const awake = useAmbientMotion()
  onAwake(awake)
  return null
}

const withProvider = (covered: boolean, children: ReactNode) =>
  createElement(AmbientMotionProvider, { covered, children })

const renderers: TestRenderer.ReactTestRenderer[] = []

const createRenderer = (element: ReactElement): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(element)
  })
  renderers.push(renderer!)
  return renderer!
}

describe('[AmbientMotionProvider / useAmbientMotion]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    mocks.currentState = 'active'
    mocks.addEventListener.mockReset()
    mocks.addEventListener.mockImplementation(() => ({ remove: vi.fn() }))
  })

  afterEach(() => {
    act(() => {
      renderers.forEach((renderer) => renderer.unmount())
    })
    renderers.length = 0
    vi.useRealTimers()
  })

  it('Given no covering overlay, should default to awake', () => {
    let awake: boolean | undefined
    createRenderer(
      withProvider(false, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )
    expect(awake).toBe(true)
  })

  it('Given a consumer rendered outside any provider, should stay awake regardless of tree coverage', () => {
    let awake: boolean | undefined
    createRenderer(createElement(Probe, { onAwake: (value) => { awake = value } }))
    expect(awake).toBe(true)
  })

  it('Given the overlay just started covering, should not sleep before the 600ms delay elapses', () => {
    let awake: boolean | undefined
    createRenderer(
      withProvider(true, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )
    expect(awake).toBe(true)

    act(() => {
      vi.advanceTimersByTime(FREEZE_DELAY_MS - 1)
    })
    expect(awake).toBe(true)
  })

  it('Given the overlay has covered for 600ms, should put the backdrop to sleep', () => {
    let awake: boolean | undefined
    createRenderer(
      withProvider(true, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )

    act(() => {
      vi.advanceTimersByTime(FREEZE_DELAY_MS)
    })
    expect(awake).toBe(false)
  })

  it('Given dismissal begins, should wake on the first frame without waiting for a timer', () => {
    let awake: boolean | undefined
    const renderer = createRenderer(
      withProvider(true, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )
    act(() => {
      vi.advanceTimersByTime(FREEZE_DELAY_MS)
    })
    expect(awake).toBe(false)

    act(() => {
      renderer.update(
        withProvider(false, createElement(Probe, { onAwake: (value) => { awake = value } })),
      )
    })

    expect(awake).toBe(true)
  })

  it('Given the wake condition, should be wired through a layout effect rather than a passive effect', () => {
    layoutEffectMocks.calls = 0
    const renderer = createRenderer(
      withProvider(true, createElement(Probe, { onAwake: () => {} })),
    )
    expect(layoutEffectMocks.calls).toBeGreaterThan(0)

    act(() => {
      vi.advanceTimersByTime(FREEZE_DELAY_MS)
    })

    layoutEffectMocks.calls = 0
    act(() => {
      renderer.update(withProvider(false, createElement(Probe, { onAwake: () => {} })))
    })

    // A useLayoutEffect swapped for useEffect at ambient-motion.tsx would
    // drop this count to zero, since it is the file's only layout effect.
    expect(layoutEffectMocks.calls).toBeGreaterThan(0)
  })

  it('Given covered flips true then false again inside the 600ms window, should never sleep', () => {
    let awake: boolean | undefined
    const renderer = createRenderer(
      withProvider(false, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )
    expect(awake).toBe(true)

    act(() => {
      renderer.update(
        withProvider(true, createElement(Probe, { onAwake: (value) => { awake = value } })),
      )
    })
    expect(awake).toBe(true)

    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(awake).toBe(true)

    act(() => {
      renderer.update(
        withProvider(false, createElement(Probe, { onAwake: (value) => { awake = value } })),
      )
    })
    expect(awake).toBe(true)

    act(() => {
      vi.advanceTimersByTime(FREEZE_DELAY_MS)
    })
    expect(awake).toBe(true)
  })

  it('Given the app backgrounds, should sleep regardless of overlay coverage, and foreground should wake it', () => {
    let awake: boolean | undefined
    createRenderer(
      withProvider(false, createElement(Probe, { onAwake: (value) => { awake = value } })),
    )
    expect(awake).toBe(true)

    act(() => {
      changeAppState('background')
    })
    expect(awake).toBe(false)

    act(() => {
      changeAppState('active')
    })
    expect(awake).toBe(true)
  })

  it('Given a consumer outside the provider (e.g. an entry-flow orb), should still sleep on AppState background', () => {
    let awake: boolean | undefined
    createRenderer(createElement(Probe, { onAwake: (value) => { awake = value } }))
    expect(awake).toBe(true)

    act(() => {
      changeAppState('background')
    })
    expect(awake).toBe(false)
  })

  it('Given many consumers mounted at once, should register a single shared AppState listener, and every consumer should observe the same transition', () => {
    const awakeValues: (boolean | undefined)[] = [undefined, undefined, undefined]
    createRenderer(
      createElement(
        Fragment,
        null,
        createElement(Probe, { onAwake: (value) => { awakeValues[0] = value } }),
        createElement(Probe, { onAwake: (value) => { awakeValues[1] = value } }),
        withProvider(false, createElement(Probe, { onAwake: (value) => { awakeValues[2] = value } })),
      ),
    )

    expect(mocks.addEventListener).toHaveBeenCalledTimes(1)
    expect(awakeValues).toEqual([true, true, true])

    act(() => {
      changeAppState('background')
    })
    expect(awakeValues).toEqual([false, false, false])
  })

  it('Given the AppState module reports background before this hook ever subscribes, should read that state on mount rather than a stale snapshot', () => {
    mocks.currentState = 'background'
    let awake: boolean | undefined
    createRenderer(createElement(Probe, { onAwake: (value) => { awake = value } }))
    expect(awake).toBe(false)
  })
})
