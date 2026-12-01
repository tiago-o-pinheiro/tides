import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, radius, sizes, spacing, typography, type ThemeScheme } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props) },
  Easing: { bezier: () => (progress: number) => progress },
}))

vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../quiet-action', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../chrome-glyph', () => ({
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
}))

import { ThemeProvider } from '../../theme'
import { Well } from './index'

const render = (scheme: ThemeScheme, props: Partial<Parameters<typeof Well>[0]> = {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(Well, { quote: '«Otra vez la misma reunión.»', date: '2 oct', ...props }),
      }),
    )
  })
  return renderer!.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

describe('[Well]', () => {
  it.each(['dark', 'light'] as const)('Given %s, should be carved into the well surface with its inks', (scheme) => {
    const root = render(scheme)
    const well = root.findAllByType('View' as never)[0]!
    const [quote, date] = root.findAllByType('Text' as never) as [TestRenderer.ReactTestInstance, TestRenderer.ReactTestInstance]

    expect(flatten(well.props.style)).toMatchObject({
      backgroundColor: palettes[scheme].surface.well,
      borderRadius: radius.lg,
      paddingVertical: spacing[3],
      paddingHorizontal: spacing[4],
    })
    expect(flatten(quote.props.style).color).toBe(palettes[scheme].text.primary)
    expect(flatten(date.props.style).color).toBe(palettes[scheme].text.tertiaryOnSurface)
    expect(flatten(date.props.style)).toMatchObject({ fontSize: typography.eyebrowDate.fontSize, letterSpacing: typography.eyebrowDate.letterSpacing })
    expect(date.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.eyebrow)
  })

  it('Given no onDatePress, should show the date as a plain line', () => {
    const root = render('dark')

    expect(root.findAllByType('Pressable' as never)).toHaveLength(0)
    expect(root.findAllByType('Text' as never).map((text) => text.props.children)).toEqual([
      '«Otra vez la misma reunión.»',
      '2 oct',
    ])
  })

  it('Given onDatePress, should make the date a 44 target that opens that day', () => {
    const onDatePress = vi.fn()
    const root = render('dark', { onDatePress, dateAccessibilityLabel: 'Abrir el 2 de octubre' })
    const target = root.findByType('Pressable' as never)
    act(() => target.props.onPress())

    expect(onDatePress).toHaveBeenCalledTimes(1)
    expect(flatten(target.props.style).minHeight).toBe(sizes.touchTarget.min)
    expect(target.props.accessibilityRole).toBe('button')
    expect(target.props.accessibilityLabel).toBe('Abrir el 2 de octubre')
  })

  it('Given an open action, should foot the well with the date and a quiet open action in one row', () => {
    const onOpen = vi.fn()
    const root = render('dark', { onOpen, openLabel: 'Open that day', openAccessibilityLabel: 'Open 2 oct' })
    const action = root.findByType('QuietAction' as never)
    const foot = root.findAllByType('View' as never).find((node) => flatten(node.props.style).flexWrap === 'wrap')!

    expect(flatten(foot.props.style)).toMatchObject({
      flexDirection: 'row',
      justifyContent: 'space-between',
      minHeight: sizes.touchTarget.min,
      rowGap: spacing[1],
    })
    expect(action.props).toMatchObject({
      scale: 'chrome',
      tone: 'secondary',
      surface: 'plate',
      label: 'Open that day',
      accessibilityLabel: 'Open 2 oct',
    })
    expect(action.props.trailing.props).toMatchObject({ name: 'open', size: sizes.dayPage.unfoldGlyph })
    expect(root.findAllByType('Pressable' as never)).toHaveLength(0)
    act(() => action.props.onPress())
    expect(onOpen).toHaveBeenCalledTimes(1)
  })

  it('Given an open action and a date press, should prefer the open action row', () => {
    const root = render('dark', { onOpen: vi.fn(), openLabel: 'Open', onDatePress: vi.fn() })

    expect(root.findAllByType('QuietAction' as never)).toHaveLength(1)
    expect(root.findAllByType('Pressable' as never)).toHaveLength(0)
  })
})
