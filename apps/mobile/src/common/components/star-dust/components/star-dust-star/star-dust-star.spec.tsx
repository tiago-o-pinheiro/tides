import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: { View: primitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    RadialGradient: primitive('RadialGradient'),
    Stop: primitive('Stop'),
  }
})

vi.mock('./hooks/use-star-twinkle', () => ({
  useStarTwinkle: () => ({ animatedStyle: {} }),
}))

import { StarDustStar } from './star-dust-star'

const renderStar = (radius: number) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(StarDustStar, {
      index: 0,
      xPct: 50,
      yPct: 50,
      radius,
      baseOpacity: 0.4,
      durationMs: 4000,
      delayMs: 0,
    }))
  })
  return renderer!
}

describe('[StarDustStar] Android radius guard', () => {
  it('Given zero radius on the first frame, should construct positive halo and core gradients', () => {
    const gradients = renderStar(0).root.findAllByType('RadialGradient' as never)

    expect(gradients.map((gradient) => gradient.props.gradientUnits)).toEqual([
      'userSpaceOnUse',
      'userSpaceOnUse',
    ])
    expect(gradients.map((gradient) => gradient.props.r)).toEqual([0.03, 0.01])
  })

  it('Given a visible star, should match each painted circle’s former 50% radius', () => {
    const renderer = renderStar(2)
    const gradients = renderer.root.findAllByType('RadialGradient' as never)
    const circles = renderer.root.findAllByType('Circle' as never)

    expect(gradients.map((gradient) => gradient.props.r)).toEqual([6, 2])
    expect(circles.map((circle) => circle.props.r)).toEqual([6, 2])
  })
})
