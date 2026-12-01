import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { spacing, wordsUnfold } from '@tides/styleguide'

vi.mock('react-native', () => ({
  StyleSheet: { create: <T,>(styles: T) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  Easing: { bezier: () => (progress: number) => progress },
  useAnimatedStyle: (factory: () => Record<string, unknown>) => factory(),
}))

import { UnfoldingAction } from './unfolding-action'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const renderAction = () => {
  const progress = { value: 0 }
  let renderer!: TestRenderer.ReactTestRenderer
  const element = (leaving: boolean) =>
    createElement(UnfoldingAction, { progress: progress as never, leaving, children: createElement('Link') })
  act(() => {
    renderer = TestRenderer.create(element(false))
  })
  const wrapper = () => renderer.root.findByType('AnimatedView' as never)
  const layout = (y: number) => {
    act(() => {
      ;(wrapper().props.onLayout as (event: unknown) => void)({ nativeEvent: { layout: { x: 0, y, width: 320, height: 22 } } })
    })
  }
  const show = (leaving: boolean, value: number) => {
    progress.value = value
    act(() => {
      renderer.update(element(leaving))
    })
  }
  return { wrapper, layout, show }
}

describe('[UnfoldingAction]', () => {
  it('Given the words folded, should sit in the flow under the lines, reachable and fully inked', () => {
    const { wrapper, layout } = renderAction()
    layout(136)

    expect(flatten(wrapper().props.style)).toEqual({ alignItems: 'flex-start', marginTop: spacing[4] })
    expect(wrapper().props.pointerEvents).toBe('auto')
    expect(wrapper().props.accessibilityElementsHidden).toBe(false)
    expect(wrapper().props.importantForAccessibility).toBe('auto')
  })

  it('Given the unfold, should hold the link at the place it rested while the lines grow beneath it', () => {
    const { wrapper, layout, show } = renderAction()
    layout(136)
    show(true, 0)

    expect(flatten(wrapper().props.style)).toMatchObject({ position: 'absolute', top: 136, left: 0, right: 0, marginTop: 0 })
  })

  it('Given the unfold, should fade the link out over the first third of the progress and keep it gone', () => {
    const { wrapper, layout, show } = renderAction()
    layout(136)

    show(true, 0)
    expect(flatten(wrapper().props.style).opacity).toBe(1)
    show(true, wordsUnfold.actionFadeEnd / 2)
    expect(flatten(wrapper().props.style).opacity).toBeCloseTo(0.5, 6)
    show(true, wordsUnfold.actionFadeEnd)
    expect(flatten(wrapper().props.style).opacity).toBe(0)
    show(true, 1)
    expect(flatten(wrapper().props.style).opacity).toBe(0)
  })

  it('Given the link leaving, should take it out of reach of a finger and a screen reader', () => {
    const { wrapper, layout, show } = renderAction()
    layout(136)
    show(true, 0.1)

    expect(wrapper().props.pointerEvents).toBe('none')
    expect(wrapper().props.accessibilityElementsHidden).toBe(true)
    expect(wrapper().props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given its leaving position reported back, should keep the place it measured at rest', () => {
    const { wrapper, layout, show } = renderAction()
    layout(136)
    show(true, 0)
    layout(0)
    show(true, 0.2)

    expect(flatten(wrapper().props.style).top).toBe(136)
  })
})
