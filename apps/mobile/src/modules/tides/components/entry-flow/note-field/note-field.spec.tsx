import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { palettes } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return { View: primitive('View'), TextInput: primitive('TextInput') }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  default: {
    createAnimatedComponent: (component: unknown) => component,
    Text: (props: Record<string, unknown>) =>
      createElement('AnimatedText', props, (props as { children?: unknown }).children as never),
  },
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes: themes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return { useTheme: () => ({ colors: themes.dark, scheme: 'dark' }) }
})
vi.mock('../hooks/use-entry-flow-note-focus', () => ({}))
vi.mock('../hooks/use-note-cap-signal', () => ({}))
vi.mock('../styles', () => ({
  stylesFor: () => ({ noteWrap: {}, noteInput: {}, noteEllipsis: {}, noteEllipsisOverlay: {}, noteEllipsisWrap: {} }),
}))

import { NoteField } from './note-field'

const render = () => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(NoteField, {
        noteRef: { current: null },
        value: '',
        maxLength: 500,
        onChangeText: () => {},
        placeholder: 'What did the night bring?',
        accessibilityLabel: 'entry.dream.a11y',
        keyboardAppearance: 'dark',
        lineHeight: 26,
        underlineStyle: { borderBottomColor: palettes.dark.sage.emph },
        onFocus: () => {},
        onBlur: () => {},
        cap: { visible: false, glyph: '…', animatedStyle: {}, accessibilityLabel: undefined },
      }),
    )
  })
  return renderer.root
}

describe('[NoteField]', () => {
  it('Given the dream field, should draw the caret and the selection in sage ink, as the writing page does', () => {
    expect(render().findByType('TextInput' as never).props).toMatchObject({
      cursorColor: palettes.dark.sage.ink,
      selectionColor: palettes.dark.sage.ink,
    })
  })
})
