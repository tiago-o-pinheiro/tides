import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors } from '@tides/styleguide'

const haptic = vi.hoisted(() => vi.fn(() => Promise.resolve()))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View',
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('expo-haptics', () => ({ impactAsync: haptic, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui', () => ({
  Pressable: (props: { children?: ReactNode; onPress?: () => void }) => createElement('Pressable', props, props.children),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))

import { DreamWordRow } from './dream-word-row'

const WORDS = ['Low', 'Heavy', 'Even', 'Good', 'Bright']

const mount = (value: number | null) => {
  const onChange = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(DreamWordRow, {
        prompt: 'this dream, now', accessibilityLabel: 'Choose a word', words: WORDS,
        colorIdx: [0, 1, 2, 3, 4], value, onChange,
      }),
    )
  })
  return { tree, onChange }
}

describe('[DreamWordRow]', () => {
  it('Given the five mood words, should offer each as a radio and mark only the chosen one', () => {
    const { tree } = mount(3)
    const radios = tree.root.findAll((node) => node.props.accessibilityRole === 'radio')

    expect(radios.map((node) => node.props.accessibilityLabel)).toEqual(WORDS)
    expect(radios.map((node) => node.props.accessibilityState.checked)).toEqual([false, false, false, true, false])
  })

  it('Given a press on a new word, should choose it and pair a light haptic with the change', () => {
    const { tree, onChange } = mount(null)

    act(() => tree.root.findAllByType('Pressable' as never)[1]!.props.onPress())

    expect(onChange).toHaveBeenCalledWith(1)
    expect(haptic).toHaveBeenCalledWith('light')
  })

  it('Given a press on the word already chosen, should stay silent to the touch', () => {
    haptic.mockClear()
    const { tree } = mount(2)

    act(() => tree.root.findAllByType('Pressable' as never)[2]!.props.onPress())

    expect(haptic).not.toHaveBeenCalled()
  })
})
