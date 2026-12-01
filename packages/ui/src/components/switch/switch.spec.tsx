import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  breathStyle: vi.fn(() => ({})),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Pressable: mockPrimitive('Pressable'),
    View: mockPrimitive('View'),
    StyleSheet: { create: (s: unknown) => s },
  }
})

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('expo-haptics', () => ({
  impactAsync: mocks.impactAsync,
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('../../hooks/use-control-scale', () => ({ useControlScale: () => 1 }))

vi.mock('./hooks/use-switch-motion', () => ({
  useSwitchMotion: () => ({ channelStyle: {}, knobPositionStyle: {}, knobColorStyle: {} }),
}))

vi.mock('./hooks/use-switch-saving-breath', () => ({
  useSwitchSavingBreath: mocks.breathStyle,
}))

import { Switch } from './switch'

type Props = Parameters<typeof Switch>[0]

const render = (props: Partial<Props> = {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  const element = () =>
    createElement(Switch, {
      on: false,
      onChange: vi.fn(),
      accessibilityLabel: 'Moon phase',
      onLabel: 'On',
      offLabel: 'Off',
      ...props,
    })
  act(() => {
    tree = TestRenderer.create(element())
  })
  const renderer = tree as unknown as TestRenderer.ReactTestRenderer
  return renderer.root.findByType('Pressable' as unknown as React.ComponentType)
}

describe('[Switch]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given the switch is off, should announce checked: false and the off label', () => {
    const pressable = render({ on: false })
    expect(pressable.props.accessibilityState).toEqual({ checked: false, disabled: false })
    expect(pressable.props.accessibilityValue).toEqual({ text: 'Off' })
  })

  it('Given the switch is on, should announce checked: true and the on label', () => {
    const pressable = render({ on: true })
    expect(pressable.props.accessibilityState).toEqual({ checked: true, disabled: false })
    expect(pressable.props.accessibilityValue).toEqual({ text: 'On' })
  })

  it('Given a stateNote, should announce it instead of the on/off label', () => {
    const pressable = render({ on: true, stateNote: 'waiting on your phone' })
    expect(pressable.props.accessibilityValue).toEqual({ text: 'waiting on your phone' })
  })

  it('Given disabled, should mark accessibilityState.disabled and not fire onChange on press', () => {
    const onChange = vi.fn()
    const pressable = render({ disabled: true, onChange })
    expect(pressable.props.accessibilityState.disabled).toBe(true)
    pressable.props.onPress()
    expect(onChange).not.toHaveBeenCalled()
    expect(mocks.impactAsync).not.toHaveBeenCalled()
  })

  it('Given a press while enabled, should flip the value and pair it with a light haptic', () => {
    const onChange = vi.fn()
    const pressable = render({ on: false, onChange })
    pressable.props.onPress()
    expect(onChange).toHaveBeenCalledWith(true)
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the wish is on but the switch is disabled, should still report checked: true', () => {
    const pressable = render({ on: true, disabled: true })
    expect(pressable.props.accessibilityState).toEqual({ checked: true, disabled: true })
  })

  it('Given the wish is on but blocked (permission split), should stay tappable — blocked is never disabled', () => {
    const onChange = vi.fn()
    const pressable = render({ on: true, blocked: true, onChange })
    expect(pressable.props.accessibilityState).toEqual({ checked: true, disabled: false })
    pressable.props.onPress()
    expect(onChange).toHaveBeenCalledWith(false)
  })

  it('Given a covered host surface, should pass its motion state to the breath', () => {
    render({ saving: true, motionAwake: false })
    expect(mocks.breathStyle).toHaveBeenCalledWith(true, false)
  })
})
