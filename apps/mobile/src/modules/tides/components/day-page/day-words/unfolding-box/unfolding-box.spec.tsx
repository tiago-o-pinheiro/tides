import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  StyleSheet: { create: <T,>(styles: T) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  useAnimatedStyle: (factory: () => Record<string, unknown>) => factory(),
}))

import { UnfoldingBox } from './unfolding-box'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const renderBox = (openHeight: number | null) => {
  const progress = { value: 0 }
  let renderer!: TestRenderer.ReactTestRenderer
  const element = (unfolding: boolean) =>
    createElement(UnfoldingBox, { progress: progress as never, unfolding, openHeight, children: createElement('Rows') })
  act(() => {
    renderer = TestRenderer.create(element(false))
  })
  const box = () => renderer.root.findByType('AnimatedView' as never)
  const layout = (height: number) => {
    act(() => {
      ;(box().props.onLayout as (event: unknown) => void)({ nativeEvent: { layout: { x: 0, y: 0, width: 320, height } } })
    })
  }
  const show = (unfolding: boolean, value: number) => {
    progress.value = value
    act(() => {
      renderer.update(element(unfolding))
    })
  }
  return { box, layout, show }
}

describe('[UnfoldingBox]', () => {
  it('Given the words folded, should give the box no height and no clip of its own', () => {
    const { box, layout } = renderBox(270)
    layout(172)

    expect(flatten(box().props.style)).toEqual({})
  })

  it('Given the unfold, should clip the box and carry it from the folded height to the open height on the progress', () => {
    const { box, layout, show } = renderBox(270)
    layout(172)

    show(true, 0)
    expect(flatten(box().props.style)).toEqual({ overflow: 'hidden', height: 172 })
    show(true, 0.5)
    expect(flatten(box().props.style).height).toBe(221)
    show(true, 1)
    expect(flatten(box().props.style).height).toBe(270)
  })

  it('Given its own animated frames reported back while unfolding, should keep the folded height it measured at rest', () => {
    const { box, layout, show } = renderBox(270)
    layout(172)
    show(true, 0.5)
    layout(221)
    show(true, 0)

    expect(flatten(box().props.style).height).toBe(172)
  })

  it('Given no open height yet, should not invent one', () => {
    const { box, layout, show } = renderBox(null)
    layout(172)
    show(true, 0.5)

    expect(flatten(box().props.style).height).toBeUndefined()
  })
})
