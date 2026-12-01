import { describe, expect, it, vi } from 'vitest'
import { createElement, useRef } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ handleHourChange: vi.fn() }))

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
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))

vi.mock('@tides/ui/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => false,
}))

vi.mock('@tides/ui', async () => {
  const { Stepper } = await import('@tides/ui/components/stepper')
  return { Stepper }
})

vi.mock('../../../../notifications', () => ({
  formatReminderHour: (hour: number, locale: string) => `${locale}:${String(hour).padStart(2, '0')}:00`,
}))

vi.mock('../../../settings-wheel/hooks/use-settings-reminder-hour', () => ({
  useSettingsReminderHour: () => ({ handleHourChange: mocks.handleHourChange }),
}))

vi.mock('../detail-shell', () => ({
  DetailShell: (props: { children?: unknown }) =>
    createElement('DetailShell', {}, props.children as never),
  DetailTitle: (props: { children?: unknown }) =>
    createElement('DetailTitle', {}, props.children as never),
}))

import { HourDetail } from './hour-detail'
import type { SettingsDetailContext } from './settings-detail.types'

const contextWith = (dailyReminderHour: number) =>
  ({
    t: (id: string) => id,
    language: 'en',
    notify: { prefs: { dailyReminderHour } },
    onBack: vi.fn(),
  }) as unknown as SettingsDetailContext

const render = (dailyReminderHour = 20) => {
  let tree: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(HourDetail, { ctx: contextWith(dailyReminderHour) }),
    )
  })
  return tree!
}

const adjustables = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root
    .findAllByType('Text' as never)
    .filter((node) => node.props.accessibilityRole === 'adjustable')

describe('[HourDetail]', () => {
  it('Given a stored hour, should offer exactly one adjustable announcing the formatted hour', () => {
    const tree = render(20)
    const units = adjustables(tree)
    expect(units).toHaveLength(1)
    expect(units[0]!.props.accessibilityLabel).toBe('you.notifications.hour.label')
    expect(units[0]!.props.accessibilityValue.text).toBe('en:20:00')
  })

  it('Given the hour reads the same string as the title would, should not echo it twice', () => {
    const tree = render(20)
    const echoes = tree.root
      .findAllByType('Text' as never)
      .filter((node) => node.props.children === 'en:20:00')
    expect(echoes).toHaveLength(1)
  })

  it('Given a single-unit control, should carry no caption of its own', () => {
    const tree = render(20)
    const captions = tree.root
      .findAllByType('Text' as never)
      .filter((node) => node.props.accessibilityRole !== 'adjustable')
    expect(captions).toHaveLength(0)
  })

  it('Given a step on the + arrow, should hand the next hour to the reminder hook', () => {
    const tree = render(20)
    const arrows = tree.root.findAllByType('Pressable' as never)
    act(() => {
      ;(arrows[1]!.props as { onPressIn: () => void }).onPressIn()
    })
    expect(mocks.handleHourChange).toHaveBeenCalledWith(21)
    act(() => {
      ;(arrows[1]!.props as { onPressOut: () => void }).onPressOut()
    })
  })

  it('Given a step down from midnight, should wrap to the end of the ring rather than clamp', () => {
    mocks.handleHourChange.mockClear()
    const tree = render(0)
    const arrows = tree.root.findAllByType('Pressable' as never)
    act(() => {
      ;(arrows[0]!.props as { onPressIn: () => void }).onPressIn()
    })
    expect(mocks.handleHourChange).toHaveBeenCalledWith(23)
    act(() => {
      ;(arrows[0]!.props as { onPressOut: () => void }).onPressOut()
    })
  })
})
