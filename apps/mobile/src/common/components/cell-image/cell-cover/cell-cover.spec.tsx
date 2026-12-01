import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Image: stub('Image'),
  StatusBar: stub('StatusBar'),
  StyleSheet: { create: (s: unknown) => s, flatten: (s: unknown) => s },
}))

vi.mock('expo-linear-gradient', () => ({ LinearGradient: stub('LinearGradient') }))
vi.mock('@react-native-masked-view/masked-view', () => ({ default: stub('MaskedView') }))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../lib/image-cell/image-sources', () => ({
  COVER_SOURCES: new Proxy({}, { get: (_target, key) => `source:${String(key)}` }),
  THUMB_SOURCES: {},
  PORTRAIT_SOURCES: {},
  NOTAR_SOURCE: 0,
}))

import { opacity, palettes, sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { CellCover } from './cell-cover'

type CoverProps = Parameters<typeof CellCover>[0]

const mount = (scheme: 'dark' | 'light', props: CoverProps) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(CellCover, props) }),
    )
  })
  return tree.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : { ...(style as object) }

describe('CellCover', () => {
  it('Given the dark theme, should draw the image at 0.85 masked by the scroll-edge ramp reversed over the lower 50 %', () => {
    const root = mount('dark', { cell: { band: 'dia', word: 'bien' }, height: 200 })
    const image = root.findByType('Image' as never)
    const ink = palettes.dark.background.base
    const { lowerThird, upperThird } = sizes.scrollEdgeMask.rampAlpha
    const share = sizes.cellImage.fadeShare.dark
    const mask = root.findByType('MaskedView' as never).props.maskElement

    expect(image.props.source).toBe('source:dia/bien')
    expect(flatten(image.props.style).opacity).toBe(opacity.cellCover.dark)
    expect(root.findAllByType('LinearGradient' as never)).toHaveLength(0)
    expect(mask.props.colors).toEqual([
      ink,
      ink,
      alpha(ink, upperThird),
      alpha(ink, lowerThird),
      alpha(ink, 0),
    ])
    expect(mask.props.locations).toEqual([0, 1 - share, 1 - (2 * share) / 3, 1 - share / 3, 1])
  })

  it('Given the light theme, should draw the image at 1.0 with the mask fading over 38 %', () => {
    const root = mount('light', { cell: { band: 'tarde', word: 'triste' }, height: 200 })
    const mask = root.findByType('MaskedView' as never).props.maskElement

    expect(flatten(root.findByType('Image' as never).props.style).opacity).toBe(1)
    expect(mask.props.colors[0]).toBe(palettes.light.background.base)
    expect(mask.props.locations[1]).toBeCloseTo(1 - sizes.cellImage.fadeShare.light)
  })

  it('Given any cover, should load without animation and stay hidden from accessibility', () => {
    const root = mount('dark', { cell: { band: 'dia', word: 'bien' }, height: 200 })
    const image = root.findByType('Image' as never)
    const wrapper = root.findAllByType('View' as never)[0]

    expect(image.props.resizeMode).toBe('cover')
    expect(image.props.resizeMethod).toBe('resize')
    expect(image.props.fadeDuration).toBe(0)
    expect(wrapper?.props.accessibilityElementsHidden).toBe(true)
    expect(wrapper?.props.importantForAccessibility).toBe('no-hide-descendants')
  })

  it('Given a cover that owns the status bar over a night band, should mount a light status bar, and none when it does not', () => {
    const owning = mount('light', { cell: { band: 'noche', word: 'bien' }, height: 200, ownsStatusBar: true })
    expect(owning.findByType('StatusBar' as never).props.barStyle).toBe('light-content')

    const day = mount('dark', { cell: { band: 'dia', word: 'bien' }, height: 200, ownsStatusBar: true })
    expect(day.findByType('StatusBar' as never).props.barStyle).toBe('dark-content')

    const plain = mount('dark', { cell: { band: 'noche', word: 'bien' }, height: 200 })
    expect(plain.findAllByType('StatusBar' as never)).toHaveLength(0)
  })
})
