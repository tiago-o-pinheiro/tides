import { createRequire } from 'node:module'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { layout, sizes, typography } from '@tides/styleguide'
import { createTextWidth } from '../../../lib/ttf-text-width'
import { styles as timeStepperStyles } from './styles'

const device = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ fontScale: device.fontScale }),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

type Driven = { value: number }

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView'), Text: mockPrimitive('AnimatedText') },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => {
      const ref = useRef<Driven | null>(null)
      if (!ref.current) ref.current = { value: initial }
      return ref.current
    },
    withTiming: (toValue: number) => toValue,
    interpolateColor: (_value: number, _input: number[], output: string[]) => output[0],
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

import { Stepper } from '@tides/ui/components/stepper'

const DEVICE_WIDTHS_DP = [320, 360] as const
const FONT_SCALES = [1, 1.3, 1.6, 2] as const
const NUMERAL_FONT_SCALE_CEILING = 1.3
const LABEL_FONT_SCALE_CEILING = 1.3
const TOUCH_SEPARATION_FLOOR_DP = 8
const TOUCH_TARGET_FLOOR_DP = 44

const require_ = createRequire(import.meta.url)
const textWidthRegular = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_400Regular.ttf'),
)
const textWidthMedium = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'),
)

const flatten = (style: unknown): Record<string, number> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean))

type UnitChrome = {
  arrowVisualWidth: number
  arrowTouchWidth: number
  arrowTouchHeight: number
  hitSlopX: number
  numeralMinWidth: number
}

const renderUnitChrome = (fontScale: number): UnitChrome => {
  device.fontScale = fontScale
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(Stepper, {
        value: 9,
        min: 0,
        max: 23,
        onChange: () => undefined,
        accessibilityLabel: 'Hour',
        label: 'HOUR',
      }),
    )
  })
  const arrow = tree!.root.findAllByType('Pressable' as never)[0]!
  const arrowStyle = flatten(arrow.props.style)
  const hitSlop = (arrow.props.hitSlop ?? { left: 0, right: 0 }) as {
    left: number
    right: number
  }
  const numeral = tree!.root
    .findAllByType('Text' as never)
    .find((node) => node.props.accessibilityRole === 'adjustable')!

  return {
    arrowVisualWidth: arrowStyle.width!,
    arrowTouchWidth: arrowStyle.width! + hitSlop.left + hitSlop.right,
    arrowTouchHeight: arrowStyle.height!,
    hitSlopX: hitSlop.left,
    numeralMinWidth: flatten(numeral.props.style).minWidth!,
  }
}

const widestInk = (
  values: readonly string[],
  fontSize: number,
  measure = textWidthRegular,
): number => Math.max(...values.map((value) => measure(value, fontSize)))

const unitWidthFor = (values: readonly string[], fontScale: number): number => {
  const chrome = renderUnitChrome(fontScale)
  const numeralFontSize =
    typography.settingsNumeral.fontSize * Math.min(fontScale, NUMERAL_FONT_SCALE_CEILING)
  return (
    2 * chrome.arrowVisualWidth +
    Math.max(chrome.numeralMinWidth, widestInk(values, numeralFontSize))
  )
}

const TWO_DIGIT_VALUES = Array.from({ length: 60 }, (_, value) =>
  String(value).padStart(2, '0'),
)

const HOUR_VALUES = Array.from(
  { length: 24 },
  (_, hour) => `${String(hour).padStart(2, '0')}:00`,
)

const UNIT_LABELS = ['HOUR', 'MINUTE', 'HORA', 'MINUTO', 'MINUT'] as const

const labelWidthFor = (label: string, fontScale: number): number => {
  const fontSize =
    typography.eyebrow.fontSize * Math.min(fontScale, LABEL_FONT_SCALE_CEILING)
  return (
    textWidthMedium(label, fontSize) + typography.eyebrow.letterSpacing * label.length
  )
}

const availableFor = (width: number): number => width - 2 * layout.screenGutter

const CASES = FONT_SCALES.flatMap((fontScale) =>
  DEVICE_WIDTHS_DP.map((width) => [fontScale, width] as const),
)

describe('[time-stepper-fit] the two units sit side by side, measured against the shipped face', () => {
  it.each(CASES)(
    'Given fontScale %s on a %sdp device, should keep both birth-time units on one row inside the gutter',
    (fontScale, width) => {
      const pair =
        2 * unitWidthFor(TWO_DIGIT_VALUES, fontScale) + timeStepperStyles.units.gap!
      expect(pair).toBeLessThanOrEqual(availableFor(width))
    },
  )

  it.each(CASES)(
    'Given fontScale %s on a %sdp device, should keep the wider HH:00 reminder unit inside the gutter',
    (fontScale, width) => {
      expect(unitWidthFor(HOUR_VALUES, fontScale)).toBeLessThanOrEqual(availableFor(width))
    },
  )

  it.each(FONT_SCALES)(
    'Given fontScale %s, should keep the two inner touch regions from meeting across the gap',
    (fontScale) => {
      const chrome = renderUnitChrome(fontScale)
      const separation = timeStepperStyles.units.gap! - 2 * chrome.hitSlopX
      expect(separation).toBeGreaterThanOrEqual(TOUCH_SEPARATION_FLOOR_DP)
    },
  )

  it.each(FONT_SCALES)(
    'Given fontScale %s, should restore the full touch target around the narrower drawn arrow',
    (fontScale) => {
      const chrome = renderUnitChrome(fontScale)
      expect(chrome.arrowVisualWidth).toBeLessThan(chrome.arrowTouchWidth)
      expect(chrome.arrowTouchWidth).toBe(sizes.stepper.arrowTarget)
      expect(chrome.arrowTouchWidth).toBeGreaterThanOrEqual(TOUCH_TARGET_FLOOR_DP)
      expect(chrome.arrowTouchHeight).toBeGreaterThanOrEqual(TOUCH_TARGET_FLOOR_DP)
    },
  )

  it.each(CASES)(
    'Given fontScale %s on a %sdp device, should keep the widest localised unit label inside its own column',
    (fontScale, width) => {
      const widestLabel = Math.max(
        ...UNIT_LABELS.map((label) => labelWidthFor(label, fontScale)),
      )
      expect(widestLabel).toBeLessThanOrEqual(unitWidthFor(TWO_DIGIT_VALUES, fontScale))
      expect(widestLabel).toBeLessThanOrEqual(availableFor(width))
    },
  )
})
