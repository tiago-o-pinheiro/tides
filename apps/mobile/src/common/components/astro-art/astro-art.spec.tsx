import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const { stub, art } = vi.hoisted(() => ({
  stub:
    (name: string) =>
    (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children),
  art: {
    available: true,
    sources: { cielo: 'source:cielo', oferta: null } as Record<string, string | null>,
  },
}))

vi.mock('react-native', () => ({
  View: stub('View'),
  Image: stub('Image'),
  StatusBar: stub('StatusBar'),
  StyleSheet: { create: (s: unknown) => s, flatten: (s: unknown) => s, absoluteFill: { position: 'absolute' } },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('expo-linear-gradient', () => ({ LinearGradient: stub('LinearGradient') }))

vi.mock('../../lib/astro-art/astro-art-sources', () => ({ ASTRO_ART: art }))

import { opacity, palettes, sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { alpha } from '@tides/utils'
import { AstroArt, type AstroArtProps } from './astro-art'

const mount = (scheme: 'dark' | 'light', props: AstroArtProps) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(ThemeProvider, { scheme, children: createElement(AstroArt, props) }),
    )
  })
  return tree
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style) ? Object.assign({}, ...style.map(flatten)) : { ...(style as object) }

describe('AstroArt', () => {
  it('Given ownsStatusBar on the sky and natal art, should set light and dark content to follow the picture', () => {
    const sky = mount('light', { artKey: 'cielo', height: 300, ownsStatusBar: true })
    const natal = mount('dark', { artKey: 'natal', height: 300, ownsStatusBar: true })

    expect(sky.root.findByType('StatusBar' as never).props.barStyle).toBe('light-content')
    expect(natal.root.findByType('StatusBar' as never).props.barStyle).toBe('dark-content')
  })

  it('Given ownsStatusBar is off, should leave the status bar to the theme', () => {
    const tree = mount('dark', { artKey: 'cielo', height: 300 })

    expect(tree.root.findAllByType('StatusBar' as never)).toHaveLength(0)
  })

  it('Given the art is not available, should render nothing', () => {
    art.available = false
    const tree = mount('dark', { artKey: 'cielo', height: 300 })
    expect(tree.toJSON()).toBeNull()
    art.available = true
  })

  it('Given a null source, should paint the neutral slot at the same size with no image', () => {
    const root = mount('dark', { artKey: 'oferta', height: 200, aspectRatio: 2.28, radius: 12, topOnly: true }).root
    const frame = flatten(root.findByType('View' as never).props.style)

    expect(root.findAllByType('Image' as never)).toHaveLength(0)
    expect(frame.backgroundColor).toBe(palettes.dark.material.plateTop)
    expect(frame.height).toBe(200)
    expect(frame.aspectRatio).toBe(2.28)
    expect(frame.borderTopLeftRadius).toBe(12)
    expect(frame.borderTopRightRadius).toBe(12)
    expect(frame.borderRadius).toBeUndefined()
  })

  it('Given a source, should draw it hidden from accessibility at the cover opacity', () => {
    const root = mount('dark', { artKey: 'cielo', height: 300 }).root
    const image = root.findByType('Image' as never)
    const frame = root.findByType('View' as never)

    expect(image.props.source).toBe('source:cielo')
    expect(image.props.resizeMode).toBe('cover')
    expect(image.props.resizeMethod).toBe('resize')
    expect(image.props.fadeDuration).toBe(0)
    expect(flatten(image.props.style).opacity).toBe(opacity.cellCover.dark)
    expect(frame.props.accessibilityElementsHidden).toBe(true)
    expect(frame.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(root.findAllByType('LinearGradient' as never)).toHaveLength(0)
  })

  it('Given fade canvas, should add a gradient into background.base as a sibling of the image', () => {
    const root = mount('light', { artKey: 'cielo', height: 300, fade: 'canvas' }).root
    const gradient = root.findByType('LinearGradient' as never)
    const ink = palettes.light.background.base

    expect(gradient.props.colors).toEqual([alpha(ink, 0), alpha(ink, 0), ink])
    expect(gradient.props.locations).toEqual([0, 1 - sizes.cellImage.fadeShare.light, 1])
    expect(gradient.findAllByType('Image' as never)).toHaveLength(0)
    expect(root.findAllByType('Image' as never)).toHaveLength(1)
    expect(root.findAllByType('Text' as never)).toHaveLength(0)
  })

  it('Given no radius, should draw square corners', () => {
    const root = mount('dark', { artKey: 'cielo', height: 300 }).root
    expect(flatten(root.findByType('View' as never).props.style).borderRadius).toBe(0)
  })
})
