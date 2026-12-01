import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles, absoluteFill: { position: 'absolute' } },
}))

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  Easing: { bezier: () => (progress: number) => progress },
  Extrapolation: { CLAMP: 'clamp' },
  interpolate: (value: number, input: number[], output: number[]) => {
    const progress = Math.min(1, Math.max(0, (value - input[0]!) / (input[1]! - input[0]!)))
    return output[0]! + progress * (output[1]! - output[0]!)
  },
  useAnimatedStyle: (worklet: () => unknown) => worklet(),
  LayoutAnimationConfig: (props: Record<string, unknown>) =>
    createElement('LayoutAnimationConfig', props, (props as { children?: ReactNode }).children),
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: (props: Record<string, unknown>) => createElement('MaskedView', props, (props as { children?: ReactNode }).children),
}))

import { ThemeProvider } from '../../theme'
import { buildEdgeStops } from './edge-stops'
import { ScrollEdgeMask } from './scroll-edge-mask'

const render = (scheme: 'dark' | 'light', scrolled: number) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(ScrollEdgeMask, {
          fadeStart: 40,
          fadeEnd: 92,
          scrollY: { value: scrolled } as never,
          children: createElement('Content'),
        }),
      }),
    )
  })
  return tree!
}

const maskOf = (tree: TestRenderer.ReactTestRenderer) => {
  const masked = tree.root.findByType('MaskedView' as never)
  let mask: TestRenderer.ReactTestRenderer
  act(() => {
    mask = TestRenderer.create(masked.props.maskElement as ReactElement)
  })
  return mask!.root
}

describe('[ScrollEdgeMask]', () => {
  it('Given Dark, should render the content alone with no mask', () => {
    const tree = render('dark', 40)
    expect(tree.root.findAllByType('MaskedView' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('Content' as never)).toHaveLength(1)
  })

  it('Given Light at rest, should keep the mask solid so resting headings are untouched', () => {
    const veil = maskOf(render('light', 0)).findByType('AnimatedView' as never)
    expect(Object.assign({}, ...(veil.props.style as object[])).opacity).toBe(1)
  })

  it('Given Light past the activation distance, should lift the veil and expose the falloff', () => {
    const veil = maskOf(render('light', 30)).findByType('AnimatedView' as never)
    expect(Object.assign({}, ...(veil.props.style as object[])).opacity).toBe(0)
  })

  it('Given Light, should paint only alpha: transparent through fadeStart, opaque from fadeEnd', () => {
    const gradient = maskOf(render('light', 30)).findByType('LinearGradient' as never)
    const ink = palettes.light.background.base
    expect(gradient.props.colors).toEqual([0, 0, 0.35, 0.8, 1].map((value) => alpha(ink, value)))
    expect(gradient.props.style).toEqual({ height: 92 })
  })
})

describe('[ScrollEdgeMask] every scheme', () => {
  const renderEvery = (scheme: 'dark' | 'light', scrolled: number) => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme,
          children: createElement(ScrollEdgeMask, {
            fadeStart: 0,
            fadeEnd: 60,
            scrollY: { value: scrolled } as never,
            everyScheme: true,
            children: createElement('Content'),
          }),
        }),
      )
    })
    return tree!
  }

  it('Given Dark and a surface that asks for every scheme, should mask the content alpha as Light does', () => {
    const tree = renderEvery('dark', 30)
    expect(tree.root.findAllByType('MaskedView' as never)).toHaveLength(1)
    const veil = maskOf(tree).findByType('AnimatedView' as never)
    expect(Object.assign({}, ...(veil.props.style as object[])).opacity).toBe(0)
  })

  it('Given Dark at rest, should keep the mask solid so the resting page is untouched', () => {
    const veil = maskOf(renderEvery('dark', 0)).findByType('AnimatedView' as never)
    expect(Object.assign({}, ...(veil.props.style as object[])).opacity).toBe(1)
  })
})

describe('[ScrollEdgeMask] rest until', () => {
  const renderResting = (scrolled: number) => {
    let tree: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme: 'dark',
          children: createElement(ScrollEdgeMask, {
            fadeStart: 0,
            fadeEnd: 60,
            scrollY: { value: scrolled } as never,
            everyScheme: true,
            restUntil: 100,
            children: createElement('Content'),
          }),
        }),
      )
    })
    return tree!
  }
  const veilOpacity = (scrolled: number) =>
    Object.assign({}, ...(maskOf(renderResting(scrolled)).findByType('AnimatedView' as never).props.style as object[])).opacity

  it('Given a rest offset, should keep the veil solid until the scroll reaches it', () => {
    expect(veilOpacity(60)).toBe(1)
    expect(veilOpacity(100)).toBe(1)
  })

  it('Given a rest offset, should lift the veil over the activation distance past it', () => {
    expect(veilOpacity(106)).toBe(0.5)
    expect(veilOpacity(112)).toBe(0)
  })
})

describe('[buildEdgeStops]', () => {
  it('Given a band, should place the ramp thirds between fadeStart and fadeEnd', () => {
    const { locations, bandHeight } = buildEdgeStops(40, 100)
    expect(bandHeight).toBe(100)
    expect(locations).toEqual([0, 0.4, 0.6, 0.8, 1])
  })

  it('Given a status-bar inset of zero, should never place a stop above the viewport', () => {
    const { locations } = buildEdgeStops(-4, 48)
    expect(locations[1]).toBe(0)
    expect(Math.min(...locations)).toBeGreaterThanOrEqual(0)
  })
})

describe('[ScrollEdgeMask] live scheme switch', () => {
  const renderSwitching = (from: 'dark' | 'light', to: 'dark' | 'light') => {
    const scrollY = { value: 480 }
    const tree = (scheme: 'dark' | 'light') =>
      createElement(ThemeProvider, {
        scheme,
        children: createElement(ScrollEdgeMask, {
          fadeStart: 40,
          fadeEnd: 92,
          scrollY: scrollY as never,
          children: createElement('Content'),
        }),
      })
    let renderer: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(tree(from))
    })
    const before = { scrollY: scrollY.value, wrappers: renderer!.root.findAllByType('LayoutAnimationConfig' as never).length }
    act(() => {
      renderer.update(tree(to))
    })
    return { renderer: renderer!, scrollY, before }
  }

  it('Given a first mount, should keep the scroll offset and replay nothing differently', () => {
    const { before } = renderSwitching('light', 'light')
    expect(before).toEqual({ scrollY: 480, wrappers: 0 })
  })

  it('Given a switch to Light, should reset the stale offset so the rest edge is untouched', () => {
    expect(renderSwitching('dark', 'light').scrollY.value).toBe(0)
  })

  it('Given a switch to Dark, should reset the offset too', () => {
    expect(renderSwitching('light', 'dark').scrollY.value).toBe(0)
  })

  it('Given a switch, should remount the content without replaying its entering animations', () => {
    const wrapper = renderSwitching('dark', 'light').renderer.root.findByType('LayoutAnimationConfig' as never)
    expect(wrapper.props.skipEntering).toBe(true)
  })

  it('Given no switch, should keep the scroll offset', () => {
    expect(renderSwitching('light', 'light').scrollY.value).toBe(480)
  })
})
