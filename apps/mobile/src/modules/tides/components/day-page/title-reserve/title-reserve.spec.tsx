import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  held: { value: 0 },
  timings: [] as Array<{ to: number; duration: number }>,
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  useSharedValue: (initial: number) => {
    mocks.held.value = initial
    return mocks.held
  },
  useAnimatedStyle: (build: () => unknown) => build(),
  withTiming: (to: number, config: { duration: number }) => {
    mocks.timings.push({ to, duration: config.duration })
    return to
  },
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))
vi.mock('react-native', () => ({ StyleSheet: { create: <T,>(styles: T) => styles } }))
vi.mock('@tides/ui', () => ({
  Skeleton: (props: Record<string, unknown>) =>
    createElement('Skeleton', props, (props as { children?: unknown }).children as never),
  SkeletonLine: (props: Record<string, unknown>) => createElement('SkeletonLine', props),
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { duration, sizes } from '@tides/styleguide'
import { TitleReserve } from './title-reserve'

const mount = (props: Parameters<typeof TitleReserve>[0]) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(TitleReserve, props))
  })
  return renderer
}

const BASE = { reserving: true, replacedByTitle: false, lineHeight: 30, topGap: 24 }

describe('[TitleReserve]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
    mocks.timings.length = 0
  })

  it('Given a reading on its way, should hold one title line plus its gap', () => {
    const view = mount(BASE).root.findByType('AnimatedView' as never)
    expect(Object.assign({}, ...[view.props.style].flat())).toMatchObject({ height: 30, marginTop: 24 })
  })

  it('Given a reading on its way, should draw one breathing title bar on the title line, clipped by the reserve', () => {
    const renderer = mount(BASE)

    expect(renderer.root.findByType('SkeletonLine' as never).props).toEqual({ lineHeight: 30, width: sizes.skeleton.titleWidth })
    expect(renderer.root.findByType('Skeleton' as never).props.breathing).toBe(true)
    expect(Object.assign({}, ...[renderer.root.findByType('AnimatedView' as never).props.style].flat())).toMatchObject({ overflow: 'hidden' })
  })

  it('Given the reserve is released, should stop breathing the bar', () => {
    const renderer = mount({ ...BASE, reserving: false })

    expect(renderer.root.findByType('Skeleton' as never).props.breathing).toBe(false)
  })

  it('Given the reserve, should stay hidden from screen readers', () => {
    const props = mount(BASE).root.findByType('AnimatedView' as never).props

    expect(props.accessibilityElementsHidden).toBe(true)
    expect(props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given the reading arrives without a title, should collapse over the background duration', () => {
    const renderer = mount(BASE)
    act(() => renderer.update(createElement(TitleReserve, { ...BASE, reserving: false })))
    expect(mocks.timings).toEqual([{ to: 0, duration: duration.background }])
  })

  it('Given the title takes the slot, should release the reserve at once', () => {
    const renderer = mount(BASE)
    act(() => renderer.update(createElement(TitleReserve, { ...BASE, reserving: false, replacedByTitle: true })))
    expect(mocks.timings).toEqual([])
    expect(mocks.held.value).toBe(0)
  })

  it('Given reduced motion, should release the reserve at once', () => {
    mocks.reduceMotion = true
    const renderer = mount(BASE)
    act(() => renderer.update(createElement(TitleReserve, { ...BASE, reserving: false })))
    expect(mocks.timings).toEqual([])
    expect(mocks.held.value).toBe(0)
  })
})
