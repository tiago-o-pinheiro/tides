import { createRequire } from 'node:module'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import {
  CHOICE_PAIR_GAP,
  CHOICE_PAIR_LINE_ALLOWANCE,
  CHOICE_PAIR_PADDING_VERTICAL,
  choicePairMeasure,
  layout,
  sizes,
  spacing,
  typography,
} from '@tides/styleguide'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { createGreedyLineCount, createTextWidth } from '../../../lib/ttf-text-width'

const device = vi.hoisted(() => ({ fontScale: 1 }))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ fontScale: device.fontScale }),
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

type Driven = { value: number }

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: {
      View: mockPrimitive('AnimatedView'),
      Text: mockPrimitive('Text'),
      createAnimatedComponent: () => mockPrimitive('AnimatedPressable'),
    },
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

vi.mock('@tides/ui', async () => ({
  Button: (await import('@tides/ui/components/button')).Button,
  ButtonPairContext: (await import('@tides/ui/components/button')).ButtonPairContext,
}))

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

import { Button } from '@tides/ui'
import { ChoicePair } from '../../../../../common/widgets/choice-pair'

const require_ = createRequire(import.meta.url)
const pillLabelWidthDp = createTextWidth(
  require_.resolve('@expo-google-fonts/dm-sans/DMSans_500Medium.ttf'),
)
const pillLabelLineCount = createGreedyLineCount(pillLabelWidthDp)

const NARROWEST_SUPPORTED_SCREEN_DP = 320
const COMMON_SCREEN_DP = 360
const SCREENS_DP = [NARROWEST_SUPPORTED_SCREEN_DP, COMMON_SCREEN_DP, 393] as const
const FONT_SCALES = [1, 1.1, 1.3, 2] as const
const TOUCH_TARGET_FLOOR_DP = 44

// The consent pair stands inside the flow, in the reading column beneath the
// plain block (spec §5, §14). Same measure and same geometry as the closing
// pair, which sits on its own measured footer.
const INTRO_CONSENT_KEYS = [
  'you.questions.intro.accept',
  'you.questions.intro.decline',
] as const satisfies readonly TranslationKey[]

const CLOSING_KEYS = [
  'you.questions.closing.keep',
  'you.questions.closing.discard',
] as const satisfies readonly TranslationKey[]

const PAIRS = [
  { surface: 'intro consent', keys: INTRO_CONSENT_KEYS },
  { surface: 'closing', keys: CLOSING_KEYS },
] as const

const labelInkWidthDp = (screenDp: number): number =>
  screenDp - 2 * layout.screenGutter - 2 * sizes.button.pillPaddingHorizontal

const labelScale = (fontScale: number): number =>
  Math.min(fontScale, sizes.button.labelFontScaleCeiling)

const wrappedLineCount = (label: string, fontScale: number, screenDp: number): number =>
  pillLabelLineCount(
    label,
    typography.action.fontSize * labelScale(fontScale),
    labelInkWidthDp(screenDp),
  )

const drawnHeightDp = (
  label: string,
  fontScale: number,
  screenDp: number,
  box: Box,
): number => {
  const lines = Math.min(
    wrappedLineCount(label, fontScale, screenDp),
    box.numberOfLines ?? Number.POSITIVE_INFINITY,
  )
  return Math.max(
    box.minHeight,
    2 * box.paddingVertical +
      lines * typography.action.lineHeight * labelScale(fontScale),
  )
}

const flatten = (style: unknown): Record<string, number> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean))

type Box = {
  minHeight: number
  paddingVertical: number
  numberOfLines: number | undefined
}

const renderPair = (labels: readonly string[], fontScale: number): Box[] => {
  device.fontScale = fontScale
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(
        ChoicePair,
        null,
        ...labels.map((label) =>
          createElement(Button, {
            key: label,
            label,
            variant: 'secondary',
            onPress: () => {},
          }),
        ),
      ),
    )
  })
  return tree!.root
    .findAllByType('AnimatedPressable' as never)
    .map((pressable) => ({
      minHeight: flatten(pressable.props.style).minHeight!,
      paddingVertical: flatten(pressable.props.style).paddingVertical!,
      numberOfLines: pressable.findByType('Text' as never).props.numberOfLines,
    }))
}

const renderLoose = (label: string, fontScale: number): Box => {
  device.fontScale = fontScale
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(Button, { label, onPress: () => {} }))
  })
  const pressable = tree!.root.findByType('AnimatedPressable' as never)
  return {
    minHeight: flatten(pressable.props.style).minHeight!,
    paddingVertical: flatten(pressable.props.style).paddingVertical!,
    numberOfLines: pressable.findByType('Text' as never).props.numberOfLines,
  }
}

const CASES = PAIRS.flatMap(({ surface, keys }) =>
  SUPPORTED_LOCALES.flatMap((locale) =>
    FONT_SCALES.flatMap((fontScale) =>
      SCREENS_DP.map((screenDp) => [surface, locale, fontScale, screenDp, keys] as const),
    ),
  ),
)

describe('[choice-pair] the two answers are one measure — questionnaire spec §5.2', () => {
  it.each(CASES)(
    'Given the %s pair in %s at fontScale %s on a %sdp screen, should draw both choices at exactly the same height',
    (_surface, locale, fontScale, screenDp, keys) => {
      const labels = keys.map((key) => dictionaries[locale][key])
      const boxes = renderPair(labels, fontScale)
      const heights = labels.map((label, index) =>
        drawnHeightDp(label, fontScale, screenDp, boxes[index]!),
      )

      expect(boxes[0]!.minHeight).toBe(boxes[1]!.minHeight)
      expect(boxes[0]!.paddingVertical).toBe(CHOICE_PAIR_PADDING_VERTICAL)
      expect(boxes[1]!.paddingVertical).toBe(CHOICE_PAIR_PADDING_VERTICAL)
      expect(heights[0]).toBe(heights[1])
      expect(heights[0]).toBe(choicePairMeasure(fontScale))
    },
  )

  it('Given the 1.3 label ceiling, should keep every consent and closing label within two measured lines', () => {
    for (const { keys } of PAIRS) {
      for (const locale of SUPPORTED_LOCALES) {
        for (const screenDp of SCREENS_DP) {
          for (const key of keys) {
            const label = dictionaries[locale][key]
            const lines = wrappedLineCount(label, 1.3, screenDp)
            const widestWord = Math.max(
              ...label.split(/\s+/).map((word) =>
                pillLabelWidthDp(word, typography.action.fontSize * labelScale(1.3)),
              ),
            )
            expect(lines, `${locale} ${key} on ${screenDp}dp`).toBeLessThanOrEqual(
              CHOICE_PAIR_LINE_ALLOWANCE,
            )
            expect(
              widestWord,
              `${locale} ${key} unbreakable word on ${screenDp}dp`,
            ).toBeLessThanOrEqual(labelInkWidthDp(screenDp))
          }
        }
      }
    }
  })

  it('Given Brazilian consent on narrow screens, should allow asymmetric label wrapping inside equal boxes', () => {
    const accept = dictionaries['pt-br']['you.questions.intro.accept']
    const decline = dictionaries['pt-br']['you.questions.intro.decline']

    expect(wrappedLineCount(accept, 1, NARROWEST_SUPPORTED_SCREEN_DP)).toBe(2)
    expect(wrappedLineCount(decline, 1, NARROWEST_SUPPORTED_SCREEN_DP)).toBe(1)
    expect(wrappedLineCount(accept, 1.1, COMMON_SCREEN_DP)).toBe(2)
    expect(wrappedLineCount(decline, 1.1, COMMON_SCREEN_DP)).toBe(1)
  })

  it.each(CASES)(
    'Given the %s pair in %s at fontScale %s on a %sdp screen, should hold every word inside the shared measure without an ellipsis',
    (_surface, locale, fontScale, screenDp, keys) => {
      for (const key of keys) {
        expect(
          wrappedLineCount(dictionaries[locale][key], fontScale, screenDp),
        ).toBeLessThanOrEqual(CHOICE_PAIR_LINE_ALLOWANCE)
      }
    },
  )

  it.each(FONT_SCALES)(
    'Given fontScale %s, should keep each half of the pair above the touch floor',
    (fontScale) => {
      expect(choicePairMeasure(fontScale)).toBeGreaterThanOrEqual(TOUCH_TARGET_FLOOR_DP)
      expect(choicePairMeasure(fontScale)).toBeGreaterThanOrEqual(sizes.button.height.hero)
    },
  )

  it.each(FONT_SCALES)(
    'Given fontScale %s, should leave the onboarding dual footers and the closing footer inside their reserved scroll clearance',
    (fontScale) => {
      const pair = 2 * choicePairMeasure(fontScale) + CHOICE_PAIR_GAP
      const bottomOffset = spacing[7]
      const noteLines =
        2 * typography.label.lineHeight * labelScale(fontScale) + spacing[4]

      expect(pair + bottomOffset).toBeLessThanOrEqual(
        sizes.onboardingFooterReserveFloor,
      )
      expect(pair + bottomOffset + noteLines).toBeLessThanOrEqual(
        sizes.questions.footerReserveClosing,
      )
    },
  )

  it('Given a hypothetical answer three lines long, should fail the allowance rather than silently unbalance the pair', () => {
    const overlong =
      'Sim, pode guardar minhas respostas para que eu possa relê-las mais tarde'

    expect(
      wrappedLineCount(overlong, 1.3, NARROWEST_SUPPORTED_SCREEN_DP),
    ).toBeGreaterThan(CHOICE_PAIR_LINE_ALLOWANCE)
  })

  it('Given the same two answers outside a pair, should still weigh the accept against the refusal — the defect the pair exists to remove', () => {
    const accept = dictionaries['pt-br']['you.questions.intro.accept']
    const decline = dictionaries['pt-br']['you.questions.intro.decline']

    const acceptHeight = drawnHeightDp(accept, 1.3, COMMON_SCREEN_DP, renderLoose(accept, 1.3))
    const declineHeight = drawnHeightDp(decline, 1.3, COMMON_SCREEN_DP, renderLoose(decline, 1.3))

    expect(acceptHeight).toBeGreaterThan(declineHeight)
    expect(acceptHeight / declineHeight).toBeGreaterThan(1.4)
  })
})
