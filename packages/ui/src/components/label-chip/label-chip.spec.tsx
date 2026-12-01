import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { duration, palettes, pressScale, recede, sizes, typography, type ThemeScheme } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  timings: [] as { to: number; duration: number }[],
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView') },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (build: () => unknown) => build(),
    withTiming: (to: number, config: { duration: number }) => {
      mocks.timings.push({ to, duration: config.duration })
      return to
    },
    interpolateColor: (value: number, _input: number[], output: string[]) => output[value >= 0.5 ? 1 : 0],
  }
})

vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))

vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { ThemeProvider } from '../../theme'
import { LabelChip, type LabelChipState } from './index'

const render = (
  scheme: ThemeScheme,
  state?: LabelChipState,
  onPress: () => void = () => {},
  extra: Partial<Parameters<typeof LabelChip>[0]> = {},
) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(LabelChip, { label: 'Marta', ...(state ? { state } : {}), onPress, ...extra }),
      }),
    )
  })
  return renderer!.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[LabelChip]', () => {
  it('Given a tappable label, should be DM Sans Medium in primary ink at the body ceiling', () => {
    const text = render('dark').findByType('Text' as never)

    expect(flatten(text.props.style)).toMatchObject({
      fontFamily: typography.action.fontFamily,
      fontSize: typography.action.fontSize,
      color: palettes.dark.text.primary,
    })
    expect(text.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
  })

  beforeEach(() => {
    mocks.reduceMotion = false
    mocks.timings.length = 0
  })

  it.each(['dark', 'light'] as const)('Given rest in %s, should sit on the chip surface at full opacity', (scheme) => {
    const root = render(scheme)
    const chip = flatten(root.findByType('AnimatedView' as never).props.style)

    expect(chip.backgroundColor).toBe(palettes[scheme].surface.chip)
    expect(chip.opacity).toBe(1)
    expect(chip.minHeight).toBe(sizes.labelChip.height)
    expect(root.findByType('Pressable' as never).props.accessibilityState).toEqual({ expanded: false })
  })

  it('Given a long label beside the kind glyph, should cap the chip to its container and let the text shrink on one line', () => {
    const root = render('dark', undefined, undefined, { label: 'A very long place name', kind: 'place' })
    const chip = flatten(root.findByType('AnimatedView' as never).props.style)
    const text = root.findByType('Text' as never)

    expect(chip.maxWidth).toBe('100%')
    expect(flatten(text.props.style).flexShrink).toBe(1)
    expect(text.props.numberOfLines).toBe(1)
  })

  it.each(['dark', 'light'] as const)('Given open in %s, should fill to chipOpen and announce expanded', (scheme) => {
    const root = render(scheme, 'open')
    const chip = flatten(root.findByType('AnimatedView' as never).props.style)

    expect(chip.backgroundColor).toBe(palettes[scheme].surface.chipOpen)
    expect(root.findByType('Pressable' as never).props.accessibilityState).toEqual({ expanded: true })
    expect(mocks.timings).toContainEqual({ to: 1, duration: duration.normal })
  })

  it.each(['dark', 'light'] as const)('Given receded in %s, should fall back to the recede opacity over 220ms', (scheme) => {
    const root = render(scheme, 'receded')
    const chip = flatten(root.findByType('AnimatedView' as never).props.style)

    expect(chip.opacity).toBe(recede.opacity)
    expect(chip.backgroundColor).toBe(palettes[scheme].surface.chip)
    expect(mocks.timings).toContainEqual({ to: 1, duration: duration.gentle })
  })

  it('Given reduced motion, should swap the fill at once, keep the opacity fade and skip the press scale', () => {
    mocks.reduceMotion = true
    const root = render('dark', 'open')
    const pressable = root.findByType('Pressable' as never)
    act(() => pressable.props.onPressIn())

    const chip = flatten(root.findByType('AnimatedView' as never).props.style)
    expect(mocks.timings).toContainEqual({ to: 1, duration: 0 })
    expect(chip.transform).toEqual([{ scale: 1 }])
  })

  it('Given a finger down, should settle to the press scale', () => {
    const root = render('dark')
    act(() => root.findByType('Pressable' as never).props.onPressIn())

    expect(mocks.timings).toContainEqual({ to: 1, duration: duration.fast })
    expect(pressScale.default).toBe(0.97)
  })

  it('Given any state, should keep a 32 tall chip reachable through 6 of hit slop', () => {
    const { hitSlop } = render('dark').findByType('Pressable' as never).props

    expect(hitSlop.top).toBe(6)
    expect(hitSlop.bottom).toBe(6)
  })

  it('Given a press, should call onPress and name the label for assistive tech', () => {
    const onPress = vi.fn()
    const pressable = render('dark', 'rest', onPress).findByType('Pressable' as never)
    act(() => pressable.props.onPress())

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(pressable.props.accessibilityRole).toBe('button')
    expect(pressable.props.accessibilityLabel).toBe('Marta')
  })

  it.each(['theme', 'person', 'place'] as const)(
    'Given kind %s, should draw a 14 glyph in ink-secondary before the text and read label then kind',
    (kind) => {
      const root = render('dark', 'rest', () => {}, { kind, kindLabel: 'tema' })
      const glyph = root.findByType('ChromeGlyph' as never)

      expect(glyph.props.name).toBe(kind)
      expect(glyph.props.size).toBe(sizes.labelChip.glyph)
      expect(glyph.props.color).toBe(palettes.dark.text.secondary)
      expect(root.findByType('Pressable' as never).props.accessibilityLabel).toBe('Marta, tema')
    },
  )

  it('Given no kind, should draw no glyph and keep the label alone', () => {
    const root = render('dark')

    expect(root.findAllByType('ChromeGlyph' as never)).toHaveLength(0)
    expect(root.findByType('Pressable' as never).props.accessibilityLabel).toBe('Marta')
  })
})
