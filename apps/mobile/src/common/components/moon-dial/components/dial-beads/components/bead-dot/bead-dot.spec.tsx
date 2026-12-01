import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'

const { stub } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native', () => ({ View: stub('View') }))

vi.mock('react-native-reanimated', () => ({
  default: { View: stub('Animated.View') },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('react-native-svg', () => ({
  default: stub('Svg'),
  Circle: stub('Circle'),
  Defs: stub('Defs'),
  RadialGradient: stub('RadialGradient'),
  Stop: stub('Stop'),
}))

vi.mock('./hooks/use-bead-dot-animation', () => ({
  useBeadDotAnimation: () => ({ dotOpacityStyle: {} }),
}))

import { ThemeProvider } from '@tides/ui/theme'
import { BeadDot } from './bead-dot'

const renderBead = (scheme: 'dark' | 'light', isAimed: boolean) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(BeadDot, {
          index: 0,
          beadCount: 5,
          scrub: { value: 0 } as never,
          isAimed,
          tintCore: '#986C53',
          tintHalo: '#FFF0E3',
          active: true,
          invitation: {} as never,
        }),
      }),
    )
  })
  const dot = tree!.root.findByType('Animated.View' as never)
  const fill = (dot.props.style as ReadonlyArray<{ backgroundColor?: string }>)[0]!.backgroundColor
  return { fill, haloCount: tree!.root.findAllByType('Svg' as never).length }
}

describe('[BeadDot] Light scaffold ink', () => {
  it('Given Light at rest, should take the secondary text ink, never sage', () => {
    const { fill, haloCount } = renderBead('light', false)
    expect(fill).toBe(palettes.light.text.secondary)
    expect(haloCount).toBe(0)
  })

  it('Given Light aimed, should take the mood deep ink with no halo', () => {
    const { fill, haloCount } = renderBead('light', true)
    expect(fill).toBe('#986C53')
    expect(haloCount).toBe(0)
  })

  it('Given Dark aimed, should keep the mood tint and its halo', () => {
    const { fill, haloCount } = renderBead('dark', true)
    expect(fill).toBe('#986C53')
    expect(haloCount).toBe(1)
  })

  it('Given Dark at rest, should keep the primary ink', () => {
    expect(renderBead('dark', false).fill).toBe(palettes.dark.text.primary)
  })
})
