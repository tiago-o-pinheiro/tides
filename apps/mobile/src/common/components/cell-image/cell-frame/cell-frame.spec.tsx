import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  TurboModuleRegistry: { get: () => null, getEnforcing: () => ({}) },
  StyleSheet: { create: <T,>(styles: T) => styles },
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  Image: (props: Record<string, unknown>) => createElement('Image', props, (props as { children?: ReactNode }).children),
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('LinearGradient', props),
}))

vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))

import { opacity, sizes } from '@tides/styleguide'
import { ThemeProvider } from '@tides/ui/theme'
import { COVER_SOURCES } from '../../../lib/image-cell'
import { CellFrame, type CellFrameProps } from './cell-frame'

const flat = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]))

const render = (scheme: 'dark' | 'light', props: CellFrameProps) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(ThemeProvider, { scheme, children: createElement(CellFrame, props) }))
  })
  return tree!.root
}

const cell = { band: 'dia', word: 'sinpalabra' } as const

describe('[CellFrame]', () => {
  it('Given an explicit height and topOnly, should clip only the top corners at that height', () => {
    const frame = flat(render('dark', { cell, height: 132, radius: 16, topOnly: true }).findByType('View' as never).props.style)
    expect(frame.height).toBe(132)
    expect(frame.overflow).toBe('hidden')
    expect(frame.borderTopLeftRadius).toBe(16)
    expect(frame.borderTopRightRadius).toBe(16)
    expect(frame.borderRadius).toBeUndefined()
  })

  it('Given an aspect ratio, should round all corners', () => {
    const frame = flat(render('dark', { cell, aspectRatio: 16 / 9, radius: 16 }).findByType('View' as never).props.style)
    expect(frame.aspectRatio).toBe(16 / 9)
    expect(frame.borderRadius).toBe(16)
  })

  it('Given a fade colour, should end the frame in a gradient that reaches that colour', () => {
    const root = render('dark', { cell, aspectRatio: 3, radius: 16, topOnly: true, fadeInto: '#112233' })
    const gradient = root.findByType('LinearGradient' as never)
    expect(gradient.props.colors[2]).toBe('#112233')
    expect(gradient.props.locations).toEqual([0, 1 - sizes.cellImage.fadeShare.dark, 1])
  })

  it('Given no fade colour, should render no gradient', () => {
    expect(render('dark', { cell, height: 132, radius: 16 }).findAllByType('LinearGradient' as never)).toHaveLength(0)
  })

  it.each(['dark', 'light'] as const)('Given %s, should draw the cover at its cover opacity with no fade', (scheme) => {
    const image = render(scheme, { cell, height: 132, radius: 16 }).findByType('Image' as never)
    expect(image.props.source).toBe(COVER_SOURCES['dia/sinpalabra'])
    expect(flat(image.props.style).opacity).toBe(opacity.cellCover[scheme])
    expect(image.props.fadeDuration).toBe(0)
    expect(image.props.resizeMethod).toBe('resize')
    expect(image.props.accessible).toBe(false)
  })
})
