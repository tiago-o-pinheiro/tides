import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Pressable: (props: Record<string, unknown>) =>
    createElement('RNPressable', props, (props as { children?: ReactNode }).children),
  View: (props: Record<string, unknown>) => createElement('View', props, (props as { children?: ReactNode }).children),
  StyleSheet: { create: (styles: unknown) => styles, absoluteFillObject: {} },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    Text: (props: Record<string, unknown>) =>
      createElement('AnimatedText', props, (props as { children?: ReactNode }).children),
  },
  interpolateColor: (progress: number, _input: number[], output: string[]) => output[Math.round(progress)],
  interpolate: (progress: number, _input: number[], output: number[]) => output[Math.round(progress)],
  Easing: { bezier: () => (progress: number) => progress },
  useAnimatedStyle: (factory: () => unknown) => factory(),
  useSharedValue: (initial: number) => {
    const ref = useRef<{ value: number } | null>(null)
    if (!ref.current) ref.current = { value: initial }
    return ref.current
  },
  withTiming: vi.fn((toValue: number) => toValue),
}))

const reduceMotionState = vi.hoisted(() => ({ value: false }))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => reduceMotionState.value }))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))

import * as Haptics from 'expo-haptics'
import { withTiming } from 'react-native-reanimated'
import { duration, easing, palettes, pressScale, radius, sizes } from '@tides/styleguide'
import { ThemeProvider } from '../../theme'
import { BackPill } from './back-pill'

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

const element = (props: Partial<Parameters<typeof BackPill>[0]> = {}, scheme: 'dark' | 'light' = 'dark') =>
  createElement(ThemeProvider, {
    scheme,
    children: createElement(BackPill, { label: 'Diario', onPress: vi.fn(), ...props }),
  })

const render = (props: Partial<Parameters<typeof BackPill>[0]> = {}, scheme: 'dark' | 'light' = 'dark') => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(element(props, scheme))
  })
  return {
    tree,
    pill: tree.root.findAllByType('AnimatedView' as never)[0]!.props,
    pressable: tree.root.findByType('RNPressable' as never).props,
    label: tree.root.findByType('AnimatedText' as never).props,
  }
}

describe('[BackPill]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    reduceMotionState.value = false
  })

  it('Given a label, should be a 44 pt fully rounded pill that holds at most its share of the row', () => {
    const style = flat(render().pill.style)

    expect(style).toMatchObject({ height: sizes.touchTarget.min, borderRadius: radius.full, maxWidth: sizes.chrome.pillMaxWidth })
  })

  it('Given a label, should name it for screen readers as a button and draw it on one line in the fixed ceiling', () => {
    const { pressable, label } = render()

    expect(pressable.accessibilityRole).toBe('button')
    expect(pressable.accessibilityLabel).toBe('Diario')
    expect(label.numberOfLines).toBe(1)
    expect(label.ellipsizeMode).toBe('tail')
    expect(label.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.fixed)
    expect(label.children).toBe('Diario')
  })

  it('Given a hint, should pass it on', () => {
    expect(render({ accessibilityHint: 'Volver' }).pressable.accessibilityHint).toBe('Volver')
  })

  it('Given no hint, should send none', () => {
    expect(render().pressable).not.toHaveProperty('accessibilityHint')
  })

  it('Given it floats over content, should be the opaque floating fill with the lit top edge and the secondary ink', () => {
    const { pill, label } = render()

    expect(flat(pill.style)).toMatchObject({
      backgroundColor: palettes.dark.surface.buttonFloating,
      borderTopColor: palettes.dark.surface.buttonEdge,
    })
    expect(flat(label.style).color).toBe(palettes.dark.text.secondary)
  })

  it('Given it sits over an image, should be the glass fill with no edge and the on-image ink', () => {
    const { pill, label } = render({ onImage: true })

    expect(flat(pill.style)).toMatchObject({
      backgroundColor: palettes.dark.surface.buttonOnImage,
      borderTopColor: 'transparent',
    })
    expect(flat(label.style).color).toBe(palettes.dark.text.onImage)
  })

  it('Given the light scheme over content, should lift the pill with the card elevation, and not over an image', () => {
    expect(flat(render({}, 'light').pill.style).boxShadow).toBeTypeOf('string')
    expect(flat(render({ onImage: true }, 'light').pill.style).boxShadow).toBeUndefined()
  })

  it('Given the dark scheme over content, should cast no shadow', () => {
    expect(flat(render().pill.style).boxShadow).toBeUndefined()
  })

  it('Given the pill leaves the image, should crossfade fill, edge and ink on the normal duration with the same progress', () => {
    const { tree } = render({ onImage: true })
    vi.mocked(withTiming).mockClear()
    act(() => tree.update(element({ onImage: false })))

    expect(withTiming).toHaveBeenCalledWith(2, { duration: duration.normal, easing: easing.gentle })
    expect(withTiming).toHaveBeenCalledTimes(1)
  })

  it('Given Reduce Motion, should change all of it at once', () => {
    reduceMotionState.value = true
    const { tree } = render({ onImage: true })
    vi.mocked(withTiming).mockClear()
    act(() => tree.update(element({ onImage: false })))

    expect(withTiming).toHaveBeenCalledWith(2, { duration: 0, easing: easing.gentle })
  })

  it('Given the flip, should keep the label and the width unchanged', () => {
    const { tree } = render({ onImage: true })
    const before = tree.root.findByType('AnimatedText' as never).props.children
    act(() => tree.update(element({ onImage: false })))

    expect(tree.root.findByType('AnimatedText' as never).props.children).toBe(before)
    expect(flat(tree.root.findAllByType('AnimatedView' as never)[0]!.props.style).width).toBeUndefined()
  })

  it('Given a back glyph, should draw it at the shared chrome glyph size in both inks', () => {
    const glyphs = render().tree.root.findAllByType('ChromeGlyph' as never)

    expect(glyphs.map((glyph) => [glyph.props.name, glyph.props.size, glyph.props.color])).toEqual([
      ['back', sizes.chrome.glyph, palettes.dark.text.secondary],
      ['back', sizes.chrome.glyph, palettes.dark.text.onImage],
    ])
  })

  it('Given a press, should settle to 0.97 in 120 ms and fire a Light haptic and the handler', () => {
    const onPress = vi.fn()
    const { pressable } = render({ onPress })
    vi.mocked(withTiming).mockClear()

    act(() => pressable.onPressIn())
    act(() => pressable.onPress())

    expect(withTiming).toHaveBeenCalledWith(pressScale.default, { duration: duration.fast, easing: easing.gentle })
    expect(Haptics.impactAsync).toHaveBeenCalledWith('light')
    expect(onPress).toHaveBeenCalledTimes(1)
  })
})
