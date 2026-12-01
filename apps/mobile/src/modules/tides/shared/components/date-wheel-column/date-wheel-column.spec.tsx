/**
 * The row's ink used to be centred by an explicit `lineHeight` set to `rowHeight`. On
 * Fabric Android that box grows with the raw OS scale while `maxFontSizeMultiplier` caps
 * the glyphs (`TextAttributeProps.java:381` vs `:439`), so the row sliced its own text.
 * The remedy is the absence of that declaration — which is why the absence is asserted
 * here directly, and why the glyph box is computed from the shipped TTF rather than
 * assumed.
 */
import { createRequire } from 'node:module'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { cappedFontScale, sizes } from '@tides/styleguide'
import { createTextWidth, readNaturalLineBoxEm } from '../../../lib/ttf-text-width'
import { type DateWheelColumnVariant } from './date-wheel-column'

const mocks = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    ScrollView: mockPrimitive('ScrollView'),
    StyleSheet: { create: (style: unknown) => style },
    useWindowDimensions: () => ({
      width: 393,
      height: 800,
      scale: 3,
      fontScale: mocks.fontScale,
    }),
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    useAnimatedStyle: () => ({}),
    useSharedValue: (initial: unknown) => ({ value: initial }),
    withTiming: (value: unknown) => value,
    Easing: { bezier: () => (t: number) => t, out: (fn: unknown) => fn },
  }
})

const { DateWheelColumn } = await import('./date-wheel-column')

const FONT_PATH = createRequire(import.meta.url).resolve(
  '@expo-google-fonts/cormorant-garamond/CormorantGaramond_500Medium.ttf',
)
const textWidthDp = createTextWidth(FONT_PATH)
const naturalLineBoxEm = readNaturalLineBoxEm(FONT_PATH)

const VARIANTS = ['compact', 'fill'] as const satisfies readonly DateWheelColumnVariant[]
const FONT_SCALES = [1, 1.15, 1.3, 1.4, 1.6, 2] as const

// A variant with no consumer is a wrong answer with a plausible name, so the
// membership is a build-time obligation: a third member leaves this incomplete.
const EVERY_VARIANT: Record<DateWheelColumnVariant, true> = { compact: true, fill: true }

const SELECTED_FONT_SIZE_BY_VARIANT: Record<DateWheelColumnVariant, number> = {
  compact: sizes.wheelRow.compactFontSizeByDist[0]!,
  fill: sizes.wheelRow.fontSizeByDist[0]!,
}

const MONTH_COLUMN_WIDTH_DP = 92

const MONTH_KEYS = [
  'you.birth.date.month.short.jan',
  'you.birth.date.month.short.feb',
  'you.birth.date.month.short.mar',
  'you.birth.date.month.short.apr',
  'you.birth.date.month.short.may',
  'you.birth.date.month.short.jun',
  'you.birth.date.month.short.jul',
  'you.birth.date.month.short.aug',
  'you.birth.date.month.short.sep',
  'you.birth.date.month.short.oct',
  'you.birth.date.month.short.nov',
  'you.birth.date.month.short.dec',
] as const satisfies readonly TranslationKey[]

const rowHeightFor = (variant: DateWheelColumnVariant, fontScale: number): number =>
  Math.ceil(
    sizes.wheelRow.baseHeightByVariant[variant] *
      cappedFontScale(fontScale, sizes.wheelRow.fontScaleCeilingByVariant[variant]),
  )

const glyphBoxFor = (variant: DateWheelColumnVariant, fontScale: number): number =>
  SELECTED_FONT_SIZE_BY_VARIANT[variant] *
  cappedFontScale(fontScale, sizes.wheelRow.fontScaleCeilingByVariant[variant]) *
  naturalLineBoxEm

const renderRowTextProps = (
  variant: DateWheelColumnVariant,
  fontScale: number,
): readonly Record<string, unknown>[] => {
  mocks.fontScale = fontScale
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(DateWheelColumn<number>, {
        values: [1, 2, 3],
        value: 2,
        onChange: () => {},
        variant,
      }),
    )
  })
  const props = tree.root
    .findAll((node) => String(node.type) === 'Text')
    .map((node) => node.props as Record<string, unknown>)
  act(() => tree.unmount())
  return props
}

const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style])
    .filter(Boolean)
    .reduce<Record<string, unknown>>(
      (merged, layer) => ({ ...merged, ...(layer as Record<string, unknown>) }),
      {},
    )

describe('[DateWheelColumn]', () => {
  it('Given the row centres a single line, should declare no line height for a platform to disagree about', () => {
    const declaring = VARIANTS.flatMap((variant) =>
      FONT_SCALES.flatMap((fontScale) =>
        renderRowTextProps(variant, fontScale)
          .filter((props) => flatten(props.style).lineHeight !== undefined)
          .map(() => `${variant} @ ${fontScale.toFixed(2)}`),
      ),
    )

    expect(declaring).toEqual([])
  })

  it('Given the glyphs stop at the ceiling, should never need more of the row than it has', () => {
    const overflowing = VARIANTS.flatMap((variant) =>
      FONT_SCALES.filter(
        (fontScale) => glyphBoxFor(variant, fontScale) > rowHeightFor(variant, fontScale),
      ).map(
        (fontScale) =>
          `${variant} @ ${fontScale.toFixed(2)} :: ${glyphBoxFor(variant, fontScale).toFixed(1)}dp of ${rowHeightFor(variant, fontScale)}dp`,
      ),
    )

    expect(overflowing).toEqual([])
  })

  it('Given the row must bound its own growth, should keep the ceiling on every text node', () => {
    const uncapped = VARIANTS.flatMap((variant) =>
      renderRowTextProps(variant, 2)
        .filter(
          (props) =>
            props.maxFontSizeMultiplier !==
              sizes.wheelRow.fontScaleCeilingByVariant[variant] || props.numberOfLines !== 1,
        )
        .map(() => variant),
    )

    expect(uncapped).toEqual([])
  })

  it('Given the row grows with the capped scale, should hold five rows until the container growth cap and three after', () => {
    expect(rowHeightFor('compact', 1)).toBe(42)
    expect(rowHeightFor('fill', 1)).toBe(56)
    expect(rowHeightFor('compact', 2)).toBe(55)
    expect(rowHeightFor('fill', 2)).toBe(79)

    expect(rowHeightFor('compact', 2)).toBeLessThanOrEqual(
      sizes.wheelRow.baseHeightByVariant.compact * sizes.wheelRow.containerGrowthCap,
    )
    expect(rowHeightFor('fill', 2)).toBeGreaterThan(
      sizes.wheelRow.baseHeightByVariant.fill * sizes.wheelRow.containerGrowthCap,
    )
  })

  it('Given a variant only earns its place by being reachable, should carry exactly the two the app renders', () => {
    expect(Object.keys(EVERY_VARIANT).sort()).toEqual([...VARIANTS].sort())
  })

  it('Given the compact curve marks the centre by erasing its neighbours, should keep that erasure out of the fill curve', () => {
    expect(sizes.wheelRow.compactOpacityByDist).toContain(0)
    expect(sizes.wheelRow.opacityByDist.filter((alpha) => alpha === 0)).toEqual([])
  })

  it('Given the widest month label in four locales, should fit its column at the ceiling', () => {
    const overflowing = SUPPORTED_LOCALES.flatMap((locale) =>
      VARIANTS.flatMap((variant) => {
        const fontSize =
          SELECTED_FONT_SIZE_BY_VARIANT[variant] *
          sizes.wheelRow.fontScaleCeilingByVariant[variant]
        return MONTH_KEYS.map((key) => ({
          key,
          locale,
          variant,
          label: dictionaries[locale][key],
          widthDp: textWidthDp(dictionaries[locale][key], fontSize),
        })).filter(({ widthDp }) => widthDp > MONTH_COLUMN_WIDTH_DP)
      }),
    ).map(
      ({ locale, variant, label, widthDp }) =>
        `${locale} ${variant} :: "${label}" :: ${widthDp.toFixed(1)}dp of ${MONTH_COLUMN_WIDTH_DP}dp`,
    )

    expect(overflowing).toEqual([])
  })
})
