import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { colors, sizes, spacing, typography } from '@tides/styleguide'

vi.mock('@react-native-masked-view/masked-view', () => ({
  default: ({ children }: { children?: unknown }) => children ?? null,
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (value: unknown) => value, absoluteFillObject: {} },
    useWindowDimensions: () => ({ fontScale: 1 }),
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
    AppState: {
      currentState: 'active',
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    default: {
      View: primitive('AnimatedView'),
      Text: primitive('Text'),
      createAnimatedComponent: () => primitive('AnimatedPressable'),
    },
    useAnimatedStyle: (factory: () => unknown) => factory(),
    useSharedValue: (initial: number) => {
      const held = useRef<{ value: number } | null>(null)
      if (!held.current) held.current = { value: initial }
      return held.current
    },
    withTiming: (toValue: number) => toValue,
    cancelAnimation: () => {},
    interpolateColor: (value: number, _input: number[], output: string[]) =>
      value >= 1 ? output[1] : output[0],
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: () => Promise.resolve(),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) =>
    createElement('LinearGradient', props),
}))

vi.mock('react-native-svg', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props)
  return {
    default: primitive('Svg'),
    Circle: primitive('Circle'),
    Defs: primitive('Defs'),
    Line: primitive('Line'),
    Mask: primitive('Mask'),
    Path: primitive('Path'),
    Polygon: primitive('Polygon'),
    Rect: primitive('Rect'),
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 47, bottom: 34, left: 0, right: 0 }),
}))

vi.mock('../../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

import { ClosingSurface } from './closing-surface'
import { Button } from '@tides/ui'

type Node = {
  type: string
  props: Record<string, unknown>
  children: Node[] | null
}

const renderInstance = (props: Partial<Parameters<typeof ClosingSurface>[0]> = {}) => {
  let renderer: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    renderer = TestRenderer.create(
      createElement(ClosingSurface, { onKeep: () => {}, onDiscard: () => {}, ...props }),
    )
  })
  return renderer as unknown as TestRenderer.ReactTestRenderer
}

const render = (props: Partial<Parameters<typeof ClosingSurface>[0]> = {}) =>
  renderInstance(props).toJSON() as unknown as Node

const walk = (node: Node | string | null): Node[] => {
  if (!node || typeof node === 'string') return []
  return [node, ...(node.children ?? []).flatMap(walk)]
}

const flattenStyle = (style: unknown): Record<string, unknown>[] => {
  if (!style) return []
  if (Array.isArray(style)) return style.flatMap(flattenStyle)
  return [style as Record<string, unknown>]
}

const styleOf = (node: Node): Record<string, unknown> =>
  Object.assign({}, ...flattenStyle(node.props.style))

const textNodeFor = (tree: Node, key: string): Node => {
  const found = walk(tree).find(
    (node) => node.type === 'Text' && node.children?.[0] === (key as unknown as Node),
  )
  if (!found) throw new Error(`no Text rendering ${key}`)
  return found
}

const SOURCE = readFileSync(
  `${new URL('.', import.meta.url).pathname}closing-surface.tsx`,
  'utf-8',
)

describe('[ClosingSurface]', () => {
  it('Given the two actions, should render them as the same quiet pill — same geometry, same fill, same label ink', () => {
    const pills = walk(render()).filter((node) => node.type === 'AnimatedPressable')

    expect(pills).toHaveLength(2)
    expect(pills.map((pill) => pill.props.accessibilityLabel)).toEqual([
      'you.questions.closing.keep',
      'you.questions.closing.discard',
    ])
    expect(styleOf(pills[0] as Node)).toEqual(styleOf(pills[1] as Node))

    const labels = pills.map((pill) => styleOf(walk(pill).find((n) => n.type === 'Text') as Node))
    expect(labels[0]).toEqual(labels[1])
    expect(labels[0]).toMatchObject({ color: colors.text.primary })
  })

  it('Given the closing choice, should give both actions the secondary fill', () => {
    const buttons = renderInstance().root.findAllByType(Button)
    expect(buttons.map((button) => button.props.variant)).toEqual(['secondary', 'secondary'])
  })

  it('Given the whole composed surface, should carry no sage anywhere — it is the screen with nothing lit on it', () => {
    const sageValues: readonly string[] = Object.values(colors.sage)
    const colourStrings = walk(render()).flatMap((node) =>
      flattenStyle(node.props.style).flatMap((style) =>
        Object.values(style).filter((value): value is string => typeof value === 'string'),
      ),
    )

    expect(colourStrings.length).toBeGreaterThan(0)
    for (const value of colourStrings) {
      expect({ value, sage: sageValues.includes(value) || value.includes('138,154,145') })
        .toEqual({ value, sage: false })
    }
  })

  it('Given the surface, should offer no back affordance and no way out other than the two pills', () => {
    const buttons = walk(render()).filter((node) => node.props.accessibilityRole === 'button')

    expect(buttons).toHaveLength(2)
    expect(walk(render()).filter((node) => node.type === 'Pressable')).toHaveLength(0)
    for (const forbidden of [
      'IconButton',
      'Gesture',
      'PanResponder',
      'BackHandler',
      'onRequestClose',
      'onLongPress',
      'Modal',
      'Swipe',
    ]) {
      expect({ forbidden, present: SOURCE.includes(forbidden) }).toEqual({
        forbidden,
        present: false,
      })
    }
  })

  it('Given the factual note, should set it in DM Sans at the tertiary rung, centred', () => {
    const note = textNodeFor(render(), 'you.questions.closing.note')

    expect(styleOf(note)).toMatchObject({
      fontFamily: typography.label.fontFamily,
      fontSize: typography.label.fontSize,
      color: colors.text.tertiary,
      textAlign: 'center',
    })
    expect(note.props.maxFontSizeMultiplier).toBe(1.3)
  })

  it('Given the opening line, should give the following paragraphs the sheet rhythm', () => {
    expect(styleOf(textNodeFor(render(), 'you.questions.closing.1')).marginBottom).toBe(
      spacing[8],
    )
  })

  it('Given the body and the footer, should scroll the words only and hold the footer fixed above the reserve', () => {
    const tree = render()
    const scroll = walk(tree).find((node) => node.type === 'ScrollView') as Node

    const scrollContent = Object.assign(
      {},
      ...flattenStyle(scroll.props.contentContainerStyle),
    )
    expect(scrollContent).toMatchObject({
      paddingTop: 47 + spacing[13],
      paddingBottom: sizes.questions.footerReserveClosing,
    })
    expect(walk(scroll).filter((node) => node.type === 'AnimatedPressable')).toHaveLength(0)

    const footer = walk(tree).find(
      (node) =>
        node.type === 'View' &&
        styleOf(node).position === 'absolute' &&
        node.props.pointerEvents === undefined,
    ) as Node
    expect(styleOf(footer)).toMatchObject({ bottom: 34 + spacing[7], left: 0, right: 0 })
    expect(walk(footer).filter((node) => node.type === 'AnimatedPressable')).toHaveLength(2)
  })

  it('Given the footer grows after layout, should reserve the measured height plus safe lift and clearance', () => {
    const renderer = renderInstance()
    const footerOf = () =>
      walk(renderer.toJSON() as unknown as Node).find(
        (node) =>
          node.type === 'View' &&
          styleOf(node).position === 'absolute' &&
          node.props.pointerEvents === undefined,
      )!

    const onLayout = footerOf().props.onLayout as (event: unknown) => void
    act(() => {
      onLayout({
        nativeEvent: { layout: { height: 400 } },
      })
    })

    const scroll = walk(renderer.toJSON() as unknown as Node).find(
      (node) => node.type === 'ScrollView',
    )!
    const scrollStyle = Object.assign({}, ...flattenStyle(scroll.props.contentContainerStyle))
    expect(scrollStyle.paddingBottom).toBe(400 + 34 + spacing[7] + spacing[8])
  })

  it('Given the footer floats over the scrolling words, should ground itself and the strip below it in the flat canvas', () => {
    const tree = render()
    const absolutes = walk(tree).filter(
      (node) => (node.type === 'View' || node.type === 'AnimatedView') && styleOf(node).position === 'absolute',
    )
    const apron = absolutes.find((node) => node.props.pointerEvents === 'none') as Node
    const footer = absolutes.find((node) => node.props.pointerEvents === undefined) as Node

    expect(styleOf(footer).backgroundColor).toBe(colors.background.base)
    expect(styleOf(apron)).toMatchObject({
      bottom: 0,
      height: 34 + spacing[7],
      backgroundColor: colors.background.base,
    })
    expect(styleOf(apron).paddingTop).toBeUndefined()
    expect(styleOf(footer).paddingTop).toBeUndefined()
  })

  it('Given the surface, should steal no focus and announce nothing', () => {
    for (const node of walk(render())) {
      expect(node.props.accessibilityLiveRegion).toBeUndefined()
      expect(node.props.accessibilityViewIsModal).toBeUndefined()
    }
    expect(SOURCE.includes('setAccessibilityFocus')).toBe(false)
  })

  it('Given the copy, should render the three closing lines in reading order above the pair', () => {
    const texts = walk(render())
      .filter((node) => node.type === 'Text')
      .map((node) => node.children?.[0])

    expect(texts).toEqual([
      'you.questions.closing.1',
      'you.questions.closing.2',
      'you.questions.closing.3',
      'you.questions.closing.keep',
      'you.questions.closing.discard',
      'you.questions.closing.note',
    ])
  })
})
