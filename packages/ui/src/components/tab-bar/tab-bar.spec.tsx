import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { layout, palettes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles, absoluteFill: {} },
    AccessibilityInfo: {
      isReduceMotionEnabled: () => Promise.resolve(false),
      addEventListener: () => ({ remove: () => {} }),
    },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    ReduceMotion: { Never: 'never' },
    useAnimatedStyle: (worklet: () => unknown) => worklet(),
    useSharedValue: (value: number) => useRef({ value }).current,
    withTiming: (value: number) => value,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('expo-linear-gradient', () => ({
  LinearGradient: (props: Record<string, unknown>) => createElement('Gradient', props),
}))

import { ThemeProvider } from '../theme-provider'
import { Pressable as SharedPressable } from '../pressable'
import { TabBar } from './tab-bar'

const ITEMS = [
  { key: 'today', label: 'Hoy' },
  { key: 'journey', label: 'Diario' },
  { key: 'notice', label: 'Ecos' },
] as const

const flatten = (style: unknown): Record<string, unknown> =>
  Object.assign({}, ...(Array.isArray(style) ? style : [style]).filter(Boolean)) as Record<string, unknown>

const treeFor = (value: string, onChange: (key: string) => void = () => {}) =>
  createElement(ThemeProvider, {
    scheme: 'dark',
    children: createElement(TabBar, {
      items: ITEMS,
      value,
      onChange,
      bottomPad: 46,
      veilHeight: 164,
      labelLineHeight: 20,
      accessibilityLabel: 'Secciones',
    }),
  })

const mount = (value: string, onChange?: (key: string) => void) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(treeFor(value, onChange))
  })
  return renderer!
}

const rerender = (renderer: TestRenderer.ReactTestRenderer, value: string) => {
  act(() => renderer.update(treeFor(value)))
}

const slotsOf = (renderer: TestRenderer.ReactTestRenderer) =>
  renderer.root.findAllByType('Pressable' as never)

const barOf = (renderer: TestRenderer.ReactTestRenderer) =>
  flatten(
    renderer.root
      .findAllByType('AnimatedView' as never)
      .find((node) => flatten(node.props.style).width === layout.tabBar.barWidth)!.props.style,
  )

const reportLayouts = (renderer: TestRenderer.ReactTestRenderer, widths: number[]) => {
  let x = 0
  slotsOf(renderer).forEach((slot, index) => {
    const width = widths[index]!
    act(() => {
      ;(slot.props.onLayout as (event: unknown) => void)({ nativeEvent: { layout: { x, width } } })
    })
    x += width + layout.tabBar.gap
  })
}

describe('[TabBar]', () => {
  it('Given the three items, should expose a tablist whose slots are tabs carrying selected state and their word', () => {
    const renderer = mount('journey')
    const slots = slotsOf(renderer)

    expect(slots.map((slot) => slot.props.accessibilityRole)).toEqual(['tab', 'tab', 'tab'])
    expect(slots.map((slot) => slot.props.accessibilityState)).toEqual([
      { selected: false },
      { selected: true },
      { selected: false },
    ])
    expect(slots.map((slot) => slot.props.accessibilityLabel)).toEqual(['Hoy', 'Diario', 'Ecos'])
    const tablist = renderer.root
      .findAllByType('View' as never)
      .find((node) => node.props.accessibilityRole === 'tablist')!
    expect(tablist.props.accessibilityLabel).toBe('Secciones')
  })

  it('Given reduced motion, should let the shared pressable trade the scale for a wash', () => {
    const shared = mount('today').root.findAllByType(SharedPressable)

    expect(shared).toHaveLength(3)
    expect(shared.every((node) => node.props.reduceMotionWash !== false)).toBe(true)
  })

  it('Given a press, should report the key of the slot, including the active one', () => {
    const onChange = vi.fn()
    const slots = slotsOf(mount('today', onChange))

    act(() => (slots[2]!.props.onPress as () => void)())
    act(() => (slots[0]!.props.onPress as () => void)())

    expect(onChange.mock.calls).toEqual([['notice'], ['today']])
  })

  it('Given the caller owns the insets, should size the veil and pad the row from its props', () => {
    const renderer = mount('today')
    const root = renderer.root.findAllByType('View' as never)[0]!
    const row = renderer.root
      .findAllByType('View' as never)
      .find((node) => node.props.accessibilityRole === 'tablist')!

    expect(flatten(root.props.style).height).toBe(164)
    expect(flatten(row.props.style).paddingBottom).toBe(46)
    expect(flatten(row.props.style).paddingTop).toBe(layout.tabBar.rowPaddingTop)
  })

  it('Given the slots have not reported, should keep the bar invisible', () => {
    expect(barOf(mount('today')).opacity).toBe(0)
  })

  it('Given every slot has reported, should seat a 24x3 sage bar centred under the active word without sliding', () => {
    const renderer = mount('journey')
    reportLayouts(renderer, [70, 80, 64])
    rerender(renderer, 'journey')
    const bar = barOf(renderer)

    expect(bar.opacity).toBe(1)
    expect(bar.width).toBe(24)
    expect(bar.height).toBe(3)
    expect(bar.backgroundColor).toBe(palettes.dark.sage.emph)
    expect(flatten((bar.transform as Array<Record<string, number>>)[0])).toEqual({
      translateX: 70 + layout.tabBar.gap + 80 / 2 - 12,
    })
  })

  it('Given the active tab changes, should move the bar under the new word', () => {
    const renderer = mount('today')
    reportLayouts(renderer, [70, 80, 64])
    rerender(renderer, 'today')
    rerender(renderer, 'notice')
    rerender(renderer, 'notice')

    const [slide] = barOf(renderer).transform as Array<{ translateX: number }>
    expect(slide?.translateX).toBe(70 + 8 + 80 + 8 + 64 / 2 - 12)
  })
})
