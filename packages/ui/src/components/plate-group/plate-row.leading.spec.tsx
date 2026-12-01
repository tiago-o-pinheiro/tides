import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { spacing } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFillObject: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
    },
    Platform: { OS: 'ios' },
    useWindowDimensions: () => ({ fontScale: 1 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-press-wash', () => ({
  usePressWash: () => ({ washStyle: { opacity: 0 }, handlePressIn: vi.fn(), handlePressOut: vi.fn() }),
}))

vi.mock('../switch', () => ({
  Switch: (props: Record<string, unknown>) => createElement('Switch', props),
}))

import { ThemeProvider } from '../../theme'
import { PlateGroup, PlateRow } from './index'

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (row: ReturnType<typeof createElement>) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(PlateGroup, { children: [row] }),
      }),
    )
  })
  return renderer!.root
}

describe('[PlateRow leading]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given a leading node, should render it before the label text', () => {
    const root = render(
      createElement(PlateRow, {
        label: 'Carta',
        leading: createElement('Glyph', { testID: 'glyph' }),
        onPress: vi.fn(),
      }),
    )
    const glyph = root.findByProps({ testID: 'glyph' })
    const label = root.findAllByType('Text' as never)[0]!
    const order = root.findAll((node) => node === glyph || node === label)

    expect(order[0]).toBe(glyph)
    expect(order[1]).toBe(label)
    expect(
      flatten(root.findByProps({ importantForAccessibility: 'no-hide-descendants' }).props.style),
    ).toMatchObject({ marginRight: spacing[1], justifyContent: 'center' })
  })

  it('Given a leading node on a plain row, should keep it out of the accessibility label', () => {
    const root = render(
      createElement(PlateRow, {
        label: 'Carta',
        sub: '5 min',
        leading: createElement('Glyph', { children: 'LEAD' }),
      }),
    )
    const row = root.findByProps({ accessibilityRole: 'text' })

    expect(row.props.accessibilityLabel).toBe('Carta, 5 min')
  })

  it('Given no leading node, should render no leading wrapper', () => {
    const root = render(createElement(PlateRow, { label: 'Carta', onPress: vi.fn() }))

    expect(root.findAllByProps({ importantForAccessibility: 'no-hide-descendants' })).toHaveLength(0)
  })
})
