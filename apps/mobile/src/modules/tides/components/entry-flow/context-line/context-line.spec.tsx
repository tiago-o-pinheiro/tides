import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes, sizes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

import { ContextLine } from './context-line'

const render = (onAction: (() => void) | null) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ContextLine, {
        text: 'Lo dejaste para luego.',
        action: onAction
          ? { label: 'borrarlo', accessibilityLabel: 'Borrar el borrador', onPress: onAction }
          : undefined,
      }),
    )
  })
  return renderer.root
}

describe('[ContextLine]', () => {
  it('Given the line, should hold its words to the note ceiling', () => {
    expect(render(() => {}).findByType('Text' as never).props).toMatchObject({
      children: 'Lo dejaste para luego.',
      maxFontSizeMultiplier: sizes.field.fontScaleCeiling.note,
      style: expect.objectContaining({ color: palettes.dark.text.tertiary }),
    })
  })

  it('Given the action, should be a quiet word with its own spoken label', () => {
    const onAction = vi.fn()
    const action = render(onAction).findByType('QuietAction' as never)

    expect(action.props).toMatchObject({ tone: 'tertiary', scale: 'chrome', label: 'borrarlo', accessibilityLabel: 'Borrar el borrador' })
    action.props.onPress()
    expect(onAction).toHaveBeenCalledTimes(1)
  })

  it('Given a line that only tells where the words are, should offer no action', () => {
    expect(render(null).findAllByType('QuietAction' as never)).toHaveLength(0)
  })
})
