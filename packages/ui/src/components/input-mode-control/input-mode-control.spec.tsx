import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({ fontScale: 1, haptic: vi.fn(), reduceMotion: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ fontScale: mocks.fontScale, width: 390, height: 800, scale: 3 }),
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: primitive('AnimatedView'), Text: primitive('AnimatedText') },
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (initial: number) => ({ value: initial }),
    useAnimatedStyle: (build: () => unknown) => build(),
    withTiming: (to: number) => to,
    interpolateColor: (value: number, _input: number[], output: string[]) => output[value >= 0.5 ? 1 : 0],
  }
})

vi.mock('expo-haptics', () => ({ impactAsync: mocks.haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('../chrome-glyph', () => ({ ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props) }))
vi.mock('../../hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))

import { ThemeProvider } from '../../theme'
import { InputModeControl, type InputMode } from './index'

const LABELS = { write: 'Write', speak: 'Speak' }

const render = (value: InputMode, onChange: (next: InputMode) => void = () => {}) => {
  let renderer: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ThemeProvider, {
        scheme: 'dark',
        children: createElement(InputModeControl, { value, onChange, labels: LABELS, accessibilityLabel: 'How to add words' }),
      }),
    )
  })
  return renderer!.root
}

const radios = (root: TestRenderer.ReactTestInstance) => root.findAll((node) => (node.type as unknown) === 'Pressable')

describe('[InputModeControl]', () => {
  beforeEach(() => {
    mocks.fontScale = 1
    mocks.haptic.mockReset()
  })

  it('Given the control, should be a radio group of two radios, one checked', () => {
    const root = render('write')
    const group = root.findAll((node) => node.props.accessibilityRole === 'radiogroup')[0]

    expect(group?.props.accessibilityLabel).toBe('How to add words')
    expect(radios(root).map((node) => [node.props.accessibilityLabel, node.props.accessibilityState.checked])).toEqual([
      ['Write', true],
      ['Speak', false],
    ])
  })

  it('Given a tap on the other segment, should change once with one Light haptic', () => {
    const onChange = vi.fn()
    const root = render('write', onChange)
    act(() => radios(root)[1]?.props.onPress())

    expect(onChange).toHaveBeenCalledWith('speak')
    expect(mocks.haptic).toHaveBeenCalledWith('light')
  })

  it('Given a tap on the selected segment, should change nothing and give no haptic', () => {
    const onChange = vi.fn()
    const root = render('speak', onChange)
    act(() => radios(root)[1]?.props.onPress())

    expect(onChange).not.toHaveBeenCalled()
    expect(mocks.haptic).not.toHaveBeenCalled()
  })

  it('Given each segment, should keep a 48 point target with a 40 point body', () => {
    const root = render('write')
    for (const radio of radios(root)) expect(radio.props.hitSlop).toEqual({ top: 4, bottom: 4, left: 0, right: 0 })
  })

  it('Given font scale up to 1.1, should draw the write and mic glyphs', () => {
    mocks.fontScale = 1.1
    const root = render('write')
    expect(root.findAllByType('ChromeGlyph' as never).map((node) => node.props.name)).toEqual(['write', 'mic'])
  })

  it('Given font scale above 1.1, should drop the glyphs', () => {
    mocks.fontScale = 1.3
    const root = render('write')
    expect(root.findAllByType('ChromeGlyph' as never)).toHaveLength(0)
  })

  it('Given the labels, should cap them at the 1.3 ceiling on one line', () => {
    const labels = render('write').findAll((node) => (node.type as unknown) === 'AnimatedText')
    for (const label of labels) {
      expect(label.props.maxFontSizeMultiplier).toBe(1.3)
      expect(label.props.numberOfLines).toBe(1)
    }
  })
})
