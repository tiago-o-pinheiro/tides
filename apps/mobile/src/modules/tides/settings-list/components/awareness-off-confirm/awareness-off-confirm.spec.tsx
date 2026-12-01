import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

vi.mock('react-native', () => ({
  Text: (props: Record<string, unknown>) => createElement('Text', props, props.children as ReactNode),
  View: (props: Record<string, unknown>) => createElement('View', props, props.children as ReactNode),
  StyleSheet: { create: (styles: unknown) => styles },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  default: { View: (props: Record<string, unknown>) => createElement('View', props, props.children as ReactNode) },
  FadeIn: { duration: () => ({ easing: () => ({}) }) },
  FadeOut: { duration: () => ({ easing: () => ({}) }) },
}))
vi.mock('expo-haptics', () => ({
  impactAsync: vi.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light' },
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('@tides/ui', () => ({
  Pressable: (props: Record<string, unknown>) => createElement('Pressable', props, props.children as ReactNode),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: { destructive: { ink: 'ink' } } }),
  byScheme: () => () => ({}),
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))

import * as Haptics from 'expo-haptics'
import { AwarenessOffConfirm } from './awareness-off-confirm'

const render = (props: { onCommit: () => void; onCancel: () => void; isSaving: boolean }) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(AwarenessOffConfirm, props))
  })
  return renderer
}

describe('[AwarenessOffConfirm]', () => {
  it('Given the confirm open, should show the title, body, commit and cancel copy', () => {
    const renderer = render({ onCommit: vi.fn(), onCancel: vi.fn(), isSaving: false })
    const texts = renderer.root.findAllByType('Text' as never).map((node) => node.props.children)

    expect(texts).toEqual(['you.data.awareness.off.confirm', 'you.data.awareness.off.body', 'you.data.awareness.off.commit'])
    expect(renderer.root.findByType('QuietAction' as never).props.label).toBe('you.data.awareness.off.cancel')
  })

  it('Given the commit pressed, should call onCommit', () => {
    const onCommit = vi.fn()
    const renderer = render({ onCommit, onCancel: vi.fn(), isSaving: false })

    act(() => {
      renderer.root.findByType('Pressable' as never).props.onPress()
    })

    expect(onCommit).toHaveBeenCalledTimes(1)
    expect(Haptics.impactAsync).toHaveBeenCalledWith('light')
  })

  it('Given the confirm open, should draw the trash glyph', () => {
    const renderer = render({ onCommit: vi.fn(), onCancel: vi.fn(), isSaving: false })

    expect(renderer.root.findByType('ChromeGlyph' as never).props.name).toBe('trash')
  })

  it('Given the cancel pressed, should call onCancel only', () => {
    const onCommit = vi.fn()
    const onCancel = vi.fn()
    const renderer = render({ onCommit, onCancel, isSaving: false })

    act(() => {
      renderer.root.findByType('QuietAction' as never).props.onPress()
    })

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onCommit).not.toHaveBeenCalled()
  })

  it('Given a save in flight, should disable the commit', () => {
    const renderer = render({ onCommit: vi.fn(), onCancel: vi.fn(), isSaving: true })

    expect(renderer.root.findByType('Pressable' as never).props.disabled).toBe(true)
  })
})
