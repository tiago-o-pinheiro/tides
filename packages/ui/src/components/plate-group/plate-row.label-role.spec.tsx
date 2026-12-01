import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { sizes, typography } from '@tides/styleguide'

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

describe('[PlateRow labelRole]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the title role, should set the label in the row title face on two lines', () => {
    const root = render(createElement(PlateRow, { label: 'Carta', labelRole: 'title', onPress: vi.fn() }))
    const label = root.findAllByType('Text' as never)[0]!

    expect(flatten(label.props.style)).toMatchObject({
      fontFamily: typography.title4.fontFamily,
      fontSize: typography.title4.fontSize,
    })
    expect(label.props.numberOfLines).toBe(2)
    expect(label.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
  })

  it('Given no role, should keep the settings label with no line limit', () => {
    const root = render(createElement(PlateRow, { label: 'Carta', onPress: vi.fn() }))
    const label = root.findAllByType('Text' as never)[0]!

    expect(flatten(label.props.style)).toMatchObject({
      fontFamily: typography.body.fontFamily,
      fontSize: typography.body.fontSize,
    })
    expect(label.props.numberOfLines).toBeUndefined()
  })
})
