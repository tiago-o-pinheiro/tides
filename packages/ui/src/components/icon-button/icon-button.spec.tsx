import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Pressable: (props: Record<string, unknown>) => createElement('RNPressable', props),
  StyleSheet: { create: (styles: unknown) => styles },
}))

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) => createElement('AnimatedView', props, (props as { children?: never }).children),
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
import { duration, easing, palettes, pressScale, sizes } from '@tides/styleguide'
import { ThemeProvider } from '../../theme'
import { IconButton } from './icon-button'

const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(Infinity).filter(Boolean))

const render = (props: Partial<Parameters<typeof IconButton>[0]> = {}) => {
  const onPress = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(IconButton, { glyph: 'close', accessibilityLabel: 'Cerrar', onPress, ...props }),
    )
  })
  return {
    onPress,
    pressable: tree.root.findByType('RNPressable' as never).props,
    disc: tree.root.findAllByType('AnimatedView' as never)[0]!.props,
    glyph: tree.root.findAllByType('ChromeGlyph' as never)[0]!.props,
  }
}

describe('[IconButton]', () => {
  it.each(['dark', 'light'] as const)('Given onImage under the %s theme, should show the light on-image ink and hide the rest ink', (scheme) => {
    let tree!: TestRenderer.ReactTestRenderer
    act(() => {
      tree = TestRenderer.create(
        createElement(ThemeProvider, {
          scheme,
          children: createElement(IconButton, {
            glyph: 'back',
            accessibilityLabel: 'Atrás',
            onPress: vi.fn(),
            onImage: true,
          }),
        }),
      )
    })
    const [rest, image] = tree.root.findAllByType('ChromeGlyph' as never)
    const [restLayer, imageLayer] = tree.root
      .findAllByType('AnimatedView' as never)
      .filter((node) => node.findAllByType('ChromeGlyph' as never).length === 1)

    expect(rest?.props.color).toBe(palettes[scheme].text.secondary)
    expect(image?.props.color).toBe(palettes[scheme].text.onImage)
    expect(flat(restLayer?.props.style).opacity).toBe(0)
    expect(flat(imageLayer?.props.style).opacity).toBe(1)
    expect(palettes.light.text.onImage).toBe(palettes.dark.text.primary)
  })

  beforeEach(() => {
    vi.clearAllMocks()
    reduceMotionState.value = false
  })

  it('Given a glyph, should be a 44 circle on the button surface with the lit top edge', () => {
    const { disc } = render()

    expect(Object.assign({}, ...[disc.style].flat())).toMatchObject({
      width: sizes.touchTarget.min,
      height: sizes.touchTarget.min,
      backgroundColor: palettes.dark.surface.button,
      borderTopColor: palettes.dark.surface.buttonEdge,
    })
  })

  it('Given onImage, should sit on the on-image plate with no edge', () => {
    const flat = Object.assign({}, ...[render({ onImage: true }).disc.style].flat())

    expect(flat.backgroundColor).toBe(palettes.dark.surface.buttonOnImage)
    expect(flat.borderTopColor).toBe('transparent')
  })

  it('Given the disc leaves the image, should crossfade to the plain variant over the normal duration', () => {
    let tree!: TestRenderer.ReactTestRenderer
    const element = (onImage: boolean) =>
      createElement(IconButton, { glyph: 'back', accessibilityLabel: 'Atrás', onPress: vi.fn(), onImage })
    act(() => {
      tree = TestRenderer.create(element(true))
    })
    vi.mocked(withTiming).mockClear()
    act(() => tree.update(element(false)))

    expect(withTiming).toHaveBeenCalledWith(0, { duration: duration.normal, easing: easing.gentle })
  })

  it('Given Reduce Motion, should switch the disc variant without a fade', () => {
    reduceMotionState.value = true
    let tree!: TestRenderer.ReactTestRenderer
    const element = (onImage: boolean) =>
      createElement(IconButton, { glyph: 'back', accessibilityLabel: 'Atrás', onPress: vi.fn(), onImage })
    act(() => {
      tree = TestRenderer.create(element(true))
    })
    vi.mocked(withTiming).mockClear()
    act(() => tree.update(element(false)))

    expect(withTiming).toHaveBeenCalledWith(0, { duration: 0, easing: easing.gentle })
  })

  it('Given floating, should sit on the opaque floating fill with the lit top edge', () => {
    const flatStyle = flat(render({ floating: true }).disc.style)

    expect(flatStyle.backgroundColor).toBe(palettes.dark.surface.buttonFloating)
    expect(flatStyle.borderTopColor).toBe(palettes.dark.surface.buttonEdge)
  })

  it('Given both onImage and floating, should let onImage win', () => {
    const flatStyle = flat(render({ floating: true, onImage: true }).disc.style)

    expect(flatStyle.backgroundColor).toBe(palettes.dark.surface.buttonOnImage)
  })

  it('Given the disc leaves the image over scrolling content, should crossfade to the floating fill over the normal duration', () => {
    let tree!: TestRenderer.ReactTestRenderer
    const element = (onImage: boolean) =>
      createElement(IconButton, { glyph: 'back', accessibilityLabel: 'Atrás', onPress: vi.fn(), onImage, floating: true })
    act(() => {
      tree = TestRenderer.create(element(true))
    })
    vi.mocked(withTiming).mockClear()
    act(() => tree.update(element(false)))

    expect(withTiming).toHaveBeenCalledWith(2, { duration: duration.normal, easing: easing.gentle })
  })

  it('Given a glyph, should draw it at 20 pt and name the control by its label', () => {
    const { pressable, glyph } = render({ glyph: 'back' })

    expect(glyph.name).toBe('back')
    expect(glyph.size).toBe(sizes.chrome.glyph)
    expect(pressable.accessibilityRole).toBe('button')
    expect(pressable.accessibilityLabel).toBe('Cerrar')
  })

  it('Given a finger lands and lifts, should settle to 0.97 and back in 120 ms on the gentle curve', () => {
    const { pressable } = render()
    vi.mocked(withTiming).mockClear()

    act(() => pressable.onPressIn())
    act(() => pressable.onPressOut())

    expect(withTiming).toHaveBeenNthCalledWith(1, pressScale.default, {
      duration: duration.fast,
      easing: easing.gentle,
    })
    expect(withTiming).toHaveBeenNthCalledWith(2, 1, { duration: duration.fast, easing: easing.gentle })
  })

  it('Given a press, should fire a Light haptic and the handler', () => {
    const { pressable, onPress } = render()

    act(() => pressable.onPress())

    expect(Haptics.impactAsync).toHaveBeenCalledWith('light')
    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it('Given disabled, should tell the platform so', () => {
    const { pressable } = render({ disabled: true })

    expect(pressable.disabled).toBe(true)
    expect(pressable.accessibilityState).toEqual({ disabled: true })
  })
})
