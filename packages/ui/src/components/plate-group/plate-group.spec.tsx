import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import {
  layout,
  opacity,
  palettes,
  radius,
  sizes,
  spacing,
  typography,
  type ThemeScheme,
} from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  pressIn: vi.fn(),
  pressOut: vi.fn(),
  platform: 'ios' as 'ios' | 'android',
  fontScale: 1,
}))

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
    Platform: {
      get OS() {
        return mocks.platform
      },
    },
    useWindowDimensions: () => ({ fontScale: mocks.fontScale }),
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
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-press-wash', () => ({
  usePressWash: () => ({
    washStyle: { opacity: 0 },
    handlePressIn: mocks.pressIn,
    handlePressOut: mocks.pressOut,
  }),
}))

vi.mock('../switch', () => ({
  Switch: (props: Record<string, unknown>) => createElement('Switch', props),
}))

import { ThemeProvider } from '../../theme'
import { PlateGroup, PlateRow } from './index'

type Instance = TestRenderer.ReactTestInstance

const flatten = (style: unknown): Record<string, unknown> =>
  Array.isArray(style)
    ? Object.assign({}, ...style.filter(Boolean).map(flatten))
    : ((style ?? {}) as Record<string, unknown>)

const render = (
  rows: ReactElement[],
  scheme: ThemeScheme = 'dark',
  slots: { header?: ReactElement; footer?: ReactElement } = {},
) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme,
        children: createElement(PlateGroup, { children: rows, ...slots }),
      }),
    )
  })
  return renderer!.root
}

const toggleRow = (key: string, on: boolean, onChange = vi.fn(), extra = {}) =>
  createElement(PlateRow, {
    key,
    label: `${key} label`,
    sub: `${key} sub`,
    toggle: { on, onChange, onLabel: 'On', offLabel: 'Off', ...extra },
  })

const rowsOf = (root: Instance) =>
  root.findAll(
    (node) =>
      ['Pressable', 'View'].includes(node.type as unknown as string) &&
      flatten(node.props.style).minHeight === sizes.plateRow.minHeight,
  )

const dividersOf = (root: Instance) =>
  root
    .findAllByType('View' as never)
    .filter((node) => flatten(node.props.style).height === 1)

describe('[PlateGroup]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.platform = 'ios'
    mocks.fontScale = 1
  })

  it('Given rows, should seat them in a flush plate behind a clip that follows the plate radius', () => {
    const root = render([toggleRow('a', true), toggleRow('b', false)])
    const views = root.findAllByType('View' as never).map((node) => flatten(node.props.style))

    expect(views[0]).toMatchObject({ padding: 0, backgroundColor: palettes.dark.surface.card })
    expect(views[1]).toEqual({ borderRadius: radius['2xl'], overflow: 'hidden' })
  })

  it('Given three rows, should draw a divider between rows only, from the group pad to the right edge', () => {
    const root = render([toggleRow('a', true), toggleRow('b', false), toggleRow('c', false)])
    const rows = rowsOf(root)
    const dividers = dividersOf(root)

    expect(rows).toHaveLength(3)
    expect(dividers).toHaveLength(2)
    expect(rows[0]!.findAll((node) => dividers.includes(node))).toHaveLength(0)
    expect(rows[1]!.findAll((node) => dividers.includes(node))).toHaveLength(1)
    expect(rows[2]!.findAll((node) => dividers.includes(node))).toHaveLength(1)
    expect(flatten(dividers[0]!.props.style)).toEqual({
      position: 'absolute',
      top: 0,
      left: layout.group.pad,
      right: 0,
      height: 1,
      backgroundColor: palettes.dark.surface.divider,
    })
  })

  it('Given Light, should keep the divider and the wash in the light inks', () => {
    const root = render([toggleRow('a', true), toggleRow('b', false)], 'light')
    const wash = root.findAllByType('AnimatedView' as never)[0]!

    expect(flatten(dividersOf(root)[0]!.props.style).backgroundColor).toBe(
      palettes.light.surface.divider,
    )
    expect(flatten(wash.props.style).backgroundColor).toBe(
      palettes.light.material.cardWashPress,
    )
  })
})

describe('[PlateGroup header and footer]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.platform = 'ios'
    mocks.fontScale = 1
  })

  it.each(['dark', 'light'] as const)(
    'Given a header in %s, should pad it by the group pad and give every row, the first too, its divider',
    (scheme) => {
      const root = render([toggleRow('a', true), toggleRow('b', false)], scheme, {
        header: createElement('Header'),
      })
      const headerBox = root.findByType('Header' as never).parent!
      const dividers = dividersOf(root)

      expect(flatten(headerBox.props.style)).toEqual({
        paddingTop: spacing[5],
        paddingHorizontal: layout.group.pad,
        paddingBottom: spacing[2],
      })
      expect(dividers).toHaveLength(2)
      expect(flatten(dividers[0]!.props.style).backgroundColor).toBe(palettes[scheme].surface.divider)
    },
  )

  it('Given a footer, should seat it last with its own padding', () => {
    const root = render([toggleRow('a', true)], 'dark', { footer: createElement('Footer') })
    const footerBox = root.findByType('Footer' as never).parent!

    expect(flatten(footerBox.props.style)).toEqual({
      paddingHorizontal: layout.group.pad,
      paddingTop: spacing[3],
      paddingBottom: spacing[5],
    })
    expect(dividersOf(root)).toHaveLength(0)
  })
})

describe('[PlateRow]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.platform = 'ios'
    mocks.fontScale = 1
  })

  it('Given a toggle, should sit on the row geometry with the narrower right pad', () => {
    const [row] = rowsOf(render([toggleRow('a', true)]))

    expect(flatten(row!.props.style)).toMatchObject({
      minHeight: sizes.plateRow.minHeight,
      paddingVertical: spacing[4],
      paddingLeft: layout.group.pad,
      paddingRight: spacing[4],
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[3],
    })
  })

  it('Given no control, should keep the group pad on both sides', () => {
    const [row] = rowsOf(render([createElement(PlateRow, { key: 'a', label: 'Plain' })]))

    expect(flatten(row!.props.style).paddingRight).toBe(layout.group.pad)
  })

  it('Given a label and a sub, should set them in the row faces and their role ceilings', () => {
    const [label, sub] = render([toggleRow('a', true)]).findAllByType('Text' as never)

    expect(flatten(label!.props.style)).toMatchObject({
      fontFamily: typography.body.fontFamily,
      fontSize: typography.body.fontSize,
      color: palettes.dark.text.primary,
    })
    expect(label!.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
    expect(label!.props.numberOfLines).toBeUndefined()
    expect(flatten(sub!.props.style)).toMatchObject({
      fontFamily: typography.label.fontFamily,
      fontSize: typography.label.fontSize,
      color: palettes.dark.text.tertiaryOnSurface,
    })
    expect(sub!.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
  })

  it('Given Android past a ceiling, should cap the line height Fabric leaves uncapped', () => {
    mocks.platform = 'android'
    mocks.fontScale = 2
    const [label, sub] = render([toggleRow('a', true)]).findAllByType('Text' as never)

    expect(flatten(label!.props.style).lineHeight).toBeCloseTo(
      (typography.body.lineHeight * sizes.fontScaleCeiling.title) / 2,
    )
    expect(flatten(sub!.props.style).lineHeight).toBe(typography.label.lineHeight)
  })

  it('Given a toggle row, should speak as one switch named by its label, hinted by its sub, valued by its state', () => {
    const [row] = rowsOf(
      render([toggleRow('a', true, vi.fn(), { blocked: true, stateNote: 'Blocked by the system' })]),
    )

    expect(row!.props).toMatchObject({
      accessibilityRole: 'switch',
      accessibilityLabel: 'a label',
      accessibilityHint: 'a sub',
      accessibilityState: { checked: true, disabled: false },
      accessibilityValue: { text: 'Blocked by the system' },
    })
  })

  it('Given a toggle row with no state note, should value it by the on or off word', () => {
    const [off] = rowsOf(render([toggleRow('a', false)]))

    expect(off!.props.accessibilityValue).toEqual({ text: 'Off' })
  })

  it('Given the kit switch inside a toggle row, should hide it from touch and from assistive tech so the row is the one target', () => {
    const root = render([toggleRow('a', true, vi.fn(), { blocked: true })])
    const control = root.findByType('Switch' as never)
    const shield = root
      .findAllByType('View' as never)
      .find((node) => node.findAllByType('Switch' as never).length === 1 && node.props.pointerEvents)!

    expect(shield.props.pointerEvents).toBe('none')
    expect(shield.props.accessibilityElementsHidden).toBe(true)
    expect(shield.props.importantForAccessibility).toBe('no-hide-descendants')
    expect(control.props).toMatchObject({ on: true, blocked: true, onLabel: 'On', offLabel: 'Off' })
  })

  it('Given a tap anywhere on a toggle row, should flip it once with exactly one light haptic', () => {
    const onChange = vi.fn()
    const [row] = rowsOf(render([toggleRow('a', true, onChange)]))

    act(() => (row!.props.onPress as () => void)())

    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(false)
    expect(mocks.impactAsync).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given a finger on a pressable row, should drive the wash and never scale the row', () => {
    const root = render([toggleRow('a', true)])
    const [row] = rowsOf(root)
    const wash = root.findAllByType('AnimatedView' as never)[0]!

    act(() => {
      ;(row!.props.onPressIn as () => void)()
      ;(row!.props.onPressOut as () => void)()
    })

    expect(mocks.pressIn).toHaveBeenCalledTimes(1)
    expect(mocks.pressOut).toHaveBeenCalledTimes(1)
    expect(flatten(wash.props.style)).toMatchObject({
      position: 'absolute',
      backgroundColor: palettes.dark.material.cardWashPress,
    })
    expect(flatten(row!.props.style).transform).toBeUndefined()
  })

  it('Given a press row, should speak as a button and fire its action with one haptic', () => {
    const onPress = vi.fn()
    const [row] = rowsOf(
      render([
        createElement(PlateRow, {
          key: 'a',
          label: 'Language',
          sub: 'English',
          trailing: createElement('Value'),
          onPress,
          accessibilityHint: 'Opens the list',
        }),
      ]),
    )

    act(() => (row!.props.onPress as () => void)())

    expect(row!.props).toMatchObject({
      accessibilityRole: 'button',
      accessibilityLabel: 'Language',
      accessibilityHint: 'Opens the list',
    })
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledTimes(1)
    expect(row!.findAllByType('Value' as never)).toHaveLength(1)
  })

  it('Given a static row, should read as one text element and offer no press', () => {
    const [row] = rowsOf(
      render([createElement(PlateRow, { key: 'a', label: 'Version', sub: '1.1.0' })]),
    )

    expect(row!.type as unknown as string).toBe('View')
    expect(row!.props).toMatchObject({
      accessible: true,
      accessibilityRole: 'text',
      accessibilityLabel: 'Version, 1.1.0',
    })
    expect(row!.props.onPress).toBeUndefined()
  })

  it('Given a disabled row, should dim its content and refuse the press', () => {
    const onChange = vi.fn()
    const [row] = rowsOf(
      render([
        createElement(PlateRow, {
          key: 'a',
          label: 'a label',
          disabled: true,
          toggle: { on: false, onChange, onLabel: 'On', offLabel: 'Off' },
        }),
      ]),
    )
    const dimmed = row!
      .findAllByType('View' as never)
      .filter((node) => flatten(node.props.style).opacity === opacity.disabled)

    expect(row!.props.onPress).toBeUndefined()
    expect(row!.props.disabled).toBe(true)
    expect(row!.props.accessibilityState).toEqual({ checked: false, disabled: true })
    expect(dimmed).toHaveLength(2)
  })

  it('Given a row with a sub-line, should render the sub-line unclamped so a consent line never truncates', () => {
    const root = render([toggleRow('a', true)])
    const sub = root.findAll(
      (node) => (node.type as unknown as string) === 'Text' && node.props.children === 'a sub',
    )

    expect(sub).toHaveLength(1)
    expect(sub[0]!.props.numberOfLines).toBeUndefined()
  })
})
