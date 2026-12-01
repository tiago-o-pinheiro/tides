import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
}))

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

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
    useAnimatedStyle: (fn: () => unknown) => fn(),
    useSharedValue: (initial: number) => ({ value: initial }),
    withTiming: (toValue: number) => toValue,
    interpolate: (value: number, input: number[], output: number[]) =>
      value >= (input[1] ?? 1) ? output[1] : output[0],
  }
})

vi.mock('@tides/ui', () => ({
  RowChevron: (props: Record<string, unknown>) => createElement('RowChevron', props),
}))

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))


import { SettingsRow } from './settings-row'
import { stylesFor } from './styles'

const styles = stylesFor('dark')

type Props = Parameters<typeof SettingsRow>[0]

const render = (props: Partial<Props> = {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  const element = () => createElement(SettingsRow, { label: 'Name', ...props })
  act(() => {
    tree = TestRenderer.create(element())
  })
  const renderer = tree as unknown as TestRenderer.ReactTestRenderer
  return renderer.root.findByType('Pressable' as unknown as React.ComponentType)
}

describe('[SettingsRow]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given only a label, should build an accessibilityLabel without a value suffix', () => {
    const pressable = render({ label: 'Name' })
    expect(pressable.props.accessibilityLabel).toBe('Name')
  })

  it('Given a value, should append it to the accessibilityLabel', () => {
    const pressable = render({ label: 'Name', value: 'Tiago' })
    expect(pressable.props.accessibilityLabel).toBe('Name. Tiago')
  })

  it('Given a sub line, should surface it as the accessibilityHint', () => {
    const pressable = render({ label: 'Name', sub: 'What should we call you?' })
    expect(pressable.props.accessibilityHint).toBe('What should we call you?')
  })

  it('Given a state note (e.g. the master row blocked by the OS), should append it to the accessibilityHint — colour is never the only indicator', () => {
    const pressable = render({
      label: 'Allow notifications',
      sub: 'You choose what arrives, and how often.',
      stateNote: 'held by your phone',
    })
    expect(pressable.props.accessibilityHint).toBe(
      'You choose what arrives, and how often.. held by your phone',
    )
  })

  it('Given an explicit hint, should announce it in place of the sub line', () => {
    const pressable = render({
      label: 'Dream journal',
      sub: 'A place to write down dreams, next to your days.',
      accessibilityHint: 'Adds a choice between a moment and a dream when you check in.',
    })
    expect(pressable.props.accessibilityHint).toBe(
      'Adds a choice between a moment and a dream when you check in.',
    )
  })

  it('Given no onPress, should disable the pressable — the row still renders, only its action is inert', () => {
    const pressable = render({ label: 'Email' })
    expect(pressable.props.disabled).toBe(true)
  })

  it('Given onPress, should fire it paired with a light haptic on press (not press-in)', () => {
    const onPress = vi.fn()
    const pressable = render({ label: 'Name', onPress })
    pressable.props.onPress()
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given no value or empty string, should omit the value line', () => {
    const pressable = render({ label: 'Name', value: '' })
    expect(pressable.props.accessibilityLabel).toBe('Name')
  })

  it('Given the value row layout, should never use baseline cross-axis alignment — Android/Fabric clips descenders (g, j, p, q, y) under it, even on a single Text child', () => {
    expect(styles.valueRow.alignItems).not.toBe('baseline')
  })
})
