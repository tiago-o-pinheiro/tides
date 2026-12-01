import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { FONT_FAMILIES, opacity, palettes } from '@tides/styleguide'
import { alpha } from '@tides/utils'

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ fontScale: 1 }),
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

vi.mock('../../hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

import { ThemeProvider } from '../../theme'
import { Stepper } from './stepper'

type StepperElementProps = Parameters<typeof Stepper>[0]

const render = (props: Partial<StepperElementProps> = {}) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(Stepper, {
        value: 7,
        min: 0,
        max: 23,
        onChange: vi.fn(),
        accessibilityLabel: 'Hour',
        ...props,
      }),
    )
  })
  return tree!
}

const adjustable = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType('Text' as never)
    .find((node) => node.props.accessibilityRole === 'adjustable')!

describe('[Stepper]', () => {
  it('Given a value, should render it zero-padded by default', () => {
    const tree = render({ value: 7 })
    expect(adjustable(tree).props.children).toBe('07')
  })

  it('Given a press-in on the + arrow, should step once immediately', () => {
    const onChange = vi.fn()
    const tree = render({ value: 7, onChange })
    const arrows = tree.root.findAllByType('Pressable' as never)
    act(() => {
      ;(arrows[1]!.props as { onPressIn: () => void }).onPressIn()
    })
    expect(onChange).toHaveBeenCalledWith(8)
    act(() => {
      ;(arrows[1]!.props as { onPressOut: () => void }).onPressOut()
    })
  })

  it('Given a press-in on the − arrow at min, should wrap to max', () => {
    const onChange = vi.fn()
    const tree = render({ value: 0, min: 0, max: 59, onChange })
    const arrows = tree.root.findAllByType('Pressable' as never)
    act(() => {
      ;(arrows[0]!.props as { onPressIn: () => void }).onPressIn()
    })
    expect(onChange).toHaveBeenCalledWith(59)
    act(() => {
      ;(arrows[0]!.props as { onPressOut: () => void }).onPressOut()
    })
  })

  it('Given no label, should render the numeral alone rather than an empty caption', () => {
    const tree = render()
    const texts = tree.root.findAllByType('Text' as never)
    expect(texts).toHaveLength(1)
  })

  it('Given a label, should render it above the numeral', () => {
    const tree = render({ label: 'HOUR' })
    const texts = tree.root.findAllByType('Text' as never)
    expect(texts.map((node) => node.props.children)).toEqual(['HOUR', '07'])
  })

  it('Given a formatter, should announce the formatted string rather than the raw number', () => {
    const tree = render({
      value: 20,
      accessibilityLabel: 'Reminder hour',
      formatValue: (v: number) => `${String(v).padStart(2, '0')}:00`,
    })
    const numeral = adjustable(tree)
    expect(numeral.props.accessibilityLabel).toBe('Reminder hour')
    expect(numeral.props.accessibilityValue).toEqual({
      min: 0,
      max: 23,
      now: 20,
      text: '20:00',
    })
  })

  it('Given the arrows, should keep them out of the accessibility tree so one element carries the unit', () => {
    const tree = render()
    const arrows = tree.root.findAllByType('Pressable' as never)
    expect(arrows).toHaveLength(2)
    for (const arrow of arrows) {
      expect(arrow.props.accessibilityElementsHidden).toBe(true)
      expect(arrow.props.importantForAccessibility).toBe('no-hide-descendants')
      expect(arrow.props.accessibilityRole).toBeUndefined()
    }
  })

  it('Given dimmed, should recede to the unset register', () => {
    const tree = render({ dimmed: true })
    const column = tree.root.findAllByType('View' as never)[0]!
    const flattened = Object.assign(
      {},
      ...(column.props.style as ReadonlyArray<Record<string, unknown> | null>).filter(Boolean),
    ) as { opacity?: number }
    expect(flattened.opacity).toBe(opacity.unset)
  })

  it('Given not dimmed, should render at full presence', () => {
    const tree = render()
    const column = tree.root.findAllByType('View' as never)[0]!
    const flattened = Object.assign(
      {},
      ...(column.props.style as ReadonlyArray<Record<string, unknown> | null>).filter(Boolean),
    ) as { opacity?: number }
    expect(flattened.opacity).toBeUndefined()
  })

  describe('unset numeral', () => {
    const numeralStyle = (scheme: 'dark' | 'light', unset: boolean) => {
      let tree: TestRenderer.ReactTestRenderer
      act(() => {
        tree = TestRenderer.create(
          createElement(ThemeProvider, {
            scheme,
            children: createElement(Stepper, { value: 9, min: 0, max: 23, onChange: vi.fn(), accessibilityLabel: 'Hour', unset }),
          }),
        )
      })
      const style = adjustable(tree!).props.style as ReadonlyArray<Record<string, unknown> | null>
      return Object.assign({}, ...style.filter(Boolean)) as { color?: string; fontFamily?: string }
    }

    it('Given Light and unset, should set the numeral in a receded ink and the Light weight', () => {
      expect(numeralStyle('light', true)).toMatchObject({
        color: alpha(palettes.light.text.primary, 0.56),
        fontFamily: FONT_FAMILIES.secondary,
      })
    })

    it('Given Light and set, should restore the full numeral on the same frame', () => {
      expect(numeralStyle('light', false).color).toBe(palettes.light.text.primary)
    })

    it('Given Dark and unset, should leave the numeral to the wrapper dim', () => {
      expect(numeralStyle('dark', true).color).toBe(palettes.dark.text.primary)
    })
  })
})
