import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useSheetRise } from './use-sheet-rise'

const UNMEASURED_RISE = 780

const mocks = vi.hoisted(() => ({
  exitCompletions: [] as ((finished: boolean) => void)[],
}))

vi.mock('react-native-reanimated', () => ({
  Easing: {
    bezier: () => (progress: number) => progress,
    out: (fn: unknown) => fn,
    inOut: (fn: unknown) => fn,
    linear: (progress: number) => progress,
    cubic: (progress: number) => progress,
    sin: (progress: number) => progress,
  },
  useSharedValue: (initial: unknown) => ({ value: initial }),
  useAnimatedStyle: (fn: () => unknown) => fn(),
  runOnJS: (fn: (...args: never[]) => unknown) => (...args: never[]) => fn(...args),
  withTiming: (
    toValue: unknown,
    _config: unknown,
    callback?: (finished: boolean) => void,
  ) => {
    if (callback !== undefined) mocks.exitCompletions.push(callback)
    return toValue
  },
}))

const mountedPerRender: boolean[] = []

const Probe = ({ visible }: { visible: boolean }) => {
  const { mounted } = useSheetRise({
    visible,
    reduceMotion: false,
    sheetHeight: { value: 0 } as never,
    dragY: { value: 0 } as never,
    unmeasuredRise: UNMEASURED_RISE,
  })
  mountedPerRender.push(mounted)
  return null
}

const renderClosed = (): TestRenderer.ReactTestRenderer => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(Probe, { visible: false }))
  })
  mountedPerRender.length = 0
  mocks.exitCompletions.length = 0
  return renderer!
}

const setVisible = (
  renderer: TestRenderer.ReactTestRenderer,
  visible: boolean,
): void => {
  act(() => {
    renderer.update(createElement(Probe, { visible }))
  })
}

describe('[useSheetRise]', () => {
  beforeEach(() => {
    mountedPerRender.length = 0
    mocks.exitCompletions.length = 0
  })

  it('Given the press that opens the sheet, should report mounted on that very render rather than after an effect', () => {
    const renderer = renderClosed()

    setVisible(renderer, true)

    expect(mountedPerRender[0]).toBe(true)
  })

  it('Given a sheet that is already visible on its first render, should mount without a second pass', () => {
    act(() => {
      TestRenderer.create(createElement(Probe, { visible: true }))
    })

    expect(mountedPerRender[0]).toBe(true)
  })

  it('Given the sheet closing, should stay in the tree until the exit animation reports finished', () => {
    const renderer = renderClosed()
    setVisible(renderer, true)

    setVisible(renderer, false)
    expect(mountedPerRender.at(-1)).toBe(true)

    act(() => {
      mocks.exitCompletions.forEach((complete) => complete(true))
    })
    expect(mountedPerRender.at(-1)).toBe(false)
  })

  it('Given an exit interrupted before it finished, should keep the sheet mounted', () => {
    const renderer = renderClosed()
    setVisible(renderer, true)
    setVisible(renderer, false)

    act(() => {
      mocks.exitCompletions.forEach((complete) => complete(false))
    })

    expect(mountedPerRender.at(-1)).toBe(true)
  })
})
