import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    StyleSheet: { create: (value: unknown) => value },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) => createElement('AnimatedView', props),
  },
}))

import { FooterApron } from './footer-apron'

const render = (props: { color: string; height: number | { value: number } }) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(FooterApron, props as never))
  })
  return renderer!.root.findByType('AnimatedView' as never)
}

const styleOf = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(style as ReadonlyArray<Record<string, unknown>>))

describe('[FooterApron]', () => {
  it('Given a colour and a height, should paint the strip from the screen bottom upward with no edge of its own', () => {
    const apron = render({ color: '#0f1519', height: 62 })

    expect(styleOf(apron.props.style)).toEqual({
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 62,
      backgroundColor: '#0f1519',
    })
  })

  it('Given a footer that rides the keyboard, should take its height from the ride itself so the apron and the footer cannot part', () => {
    const ride = { value: 412 }
    const apron = render({ color: '#0f1519', height: ride })

    expect(styleOf(apron.props.style).height).toBe(ride)
  })

  it('Given the apron covers live scroll area, should never accept a touch — it would silently cost the bottom strip its scroll-drag initiation', () => {
    expect(render({ color: '#0f1519', height: 62 }).props.pointerEvents).toBe('none')
  })
})
