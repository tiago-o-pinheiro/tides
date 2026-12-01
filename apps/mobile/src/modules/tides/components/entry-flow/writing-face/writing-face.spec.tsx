import { describe, expect, it, vi } from 'vitest'
import { createElement, useState } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import { duration, palettes, sizes, typography } from '@tides/styleguide'
import { type PageRoom } from '../lib/page-room'

const mocks = vi.hoisted(() => ({
  followCaret: vi.fn(),
  scrollTo: vi.fn(),
  setSelection: vi.fn(),
  resting: [] as boolean[],
  cappedLineHeights: [] as [number, number][],
  reduceMotion: false,
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    TextInput: primitive('TextInput'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: <T,>(styles: T) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never),
  },
  FadeOut: { duration: (duration: number) => ({ easing: () => ({ duration }) }) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('@tides/ui', () => ({
  UndoNotice: (props: Record<string, unknown>) => createElement('UndoNotice', props),
  ScrollEdgeMask: (props: Record<string, unknown>) =>
    createElement('ScrollEdgeMask', props, (props as { children?: unknown }).children as never),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes: themes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: themes.dark, scheme: 'dark', isLight: false }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(themes.dark),
  }
})
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number, ceiling: number) => {
    mocks.cappedLineHeights.push([lineHeight, ceiling])
    return lineHeight
  },
}))
vi.mock('../../../../../core/services/theme-preference', () => ({
  keyboardAppearanceFor: () => 'dark',
  useThemePreference: () => ({ scheme: 'dark', isPinned: false }),
}))
vi.mock('../../../../language', () => ({
  useTranslate: () => (key: string) => key,
}))
vi.mock('../../../you/hooks/use-scroll-offset', () => ({
  useScrollOffset: () => ({ scrollY: { value: 0 }, handleScroll: () => {} }),
}))
vi.mock('../context-line', () => ({
  ContextLine: (props: Record<string, unknown>) => createElement('ContextLine', props),
}))
vi.mock('./hooks/use-page-field', async () => {
  const { useRef } = await vi.importActual<typeof import('react')>('react')
  return {
    usePageField: (_noteLength: number, resting: boolean) => {
      mocks.resting.push(resting)
      return {
        inputRef: useRef(null),
        scrollRef: useRef(null),
        handleSelectionChange: () => {},
        followCaret: mocks.followCaret,
      }
    },
  }
})

import { WritingFace } from './writing-face'

type WritingFaceProps = Parameters<typeof WritingFace>[0]

const nodeMockOf = (element: { type: unknown }) => {
  if (element.type === 'ScrollView') return { scrollTo: mocks.scrollTo }
  if (element.type === 'TextInput') return { setSelection: mocks.setSelection }
  return null
}

const render = (props: Partial<WritingFaceProps> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(WritingFace, {
        note: '',
        onChangeNote: () => {},
        placeholder: 'What did today ask of you?',
        onDiscardDraft: null,
        joined: null,
        room: null,
        editNotes: { warning: false, keptLocally: false },
        ...props,
      }),
      { createNodeMock: nodeMockOf },
    )
  })
  return renderer.root
}

const texts = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('Text' as never).map((node) => node.props.children as unknown)

describe('[WritingFace]', () => {
  it('shows the attached thread in the context slot with its detach action, ahead of draft context', () => {
    const detach = vi.fn()
    const root = render({
      note: 'He hablado con Marta.',
      resuming: { threadId: 't1', label: 'las actas' },
      onDetachThread: detach,
      onDiscardDraft: () => {},
    })
    const context = root.findByType('ContextLine' as never)
    expect(context.props).toMatchObject({
      text: 'entry.compose.resuming',
      action: { label: 'entry.compose.resuming.detach', accessibilityLabel: 'entry.compose.resuming.detach.a11y' },
    })
    act(() => context.props.action.onPress())
    expect(detach).toHaveBeenCalledOnce()
    expect(root.findByType('TextInput' as never).props.value).toBe('He hablado con Marta.')
  })

  it('keeps the attached context visible with no quitar action while saving', () => {
    const root = render({ resuming: { threadId: 't1', label: 'las actas' }, onDetachThread: undefined })
    expect(root.findByType('ContextLine' as never).props).toMatchObject({ text: 'entry.compose.resuming' })
    expect(root.findByType('ContextLine' as never).props.action).toBeUndefined()
  })

  it('removes the resuming line after quitar while every typed word remains', () => {
    const Probe = () => {
      const [attached, setAttached] = useState(true)
      return createElement(WritingFace, {
        note: 'He hablado con Marta.\nLe parece bien.',
        onChangeNote: () => {},
        placeholder: '',
        onDiscardDraft: null,
        joined: null,
        room: null,
        editNotes: { warning: false, keptLocally: false },
        resuming: attached ? { threadId: 't1', label: 'las actas' } : null,
        onDetachThread: () => setAttached(false),
      })
    }
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => { renderer = TestRenderer.create(createElement(Probe), { createNodeMock: nodeMockOf }) })
    act(() => renderer.root.findByType('ContextLine' as never).props.action.onPress())
    expect(renderer.root.findAllByType('ContextLine' as never)).toHaveLength(0)
    expect(renderer.root.findByType('TextInput' as never).props.value).toBe('He hablado con Marta.\nLe parece bien.')
  })

  it.each([false, true])('uses a token fade for context removal with reduced motion %s', (reduceMotion) => {
    mocks.reduceMotion = reduceMotion
    const root = render({ resuming: { threadId: 't1', label: 'las actas' }, onDetachThread: () => {} })
    const wrapper = root.findByType('AnimatedView' as never)
    expect(wrapper.props.exiting).toEqual(reduceMotion ? undefined : { duration: duration.fast })
    mocks.reduceMotion = false
  })

  it('gives joined context precedence over an attachment', () => {
    const root = render({
      joined: { note: 'before\n\nafter', broughtFrom: 6 },
      resuming: { threadId: 't1', label: 'las actas' },
      onDetachThread: () => {},
    })
    expect(root.findByType('ContextLine' as never).props.text).toBe('entry.compose.joined')
  })
  it('Given the page, should ask the question as a header and invite with the prompt as placeholder and hint', () => {
    const root = render()

    expect(root.findByType('Text' as never).props).toMatchObject({ accessibilityRole: 'header', children: 'entry.compose.title' })
    expect(root.findByType('TextInput' as never).props).toMatchObject({
      placeholder: 'What did today ask of you?',
      accessibilityHint: 'What did today ask of you?',
      accessibilityLabel: 'entry.note.a11y',
      placeholderTextColor: palettes.dark.text.tertiary,
    })
  })

  it('Given the person tapping the page after a transcription, should hand focus to the Write transition', () => {
    const onTapPage = vi.fn()
    const root = render({ voice: { focusToken: 0, onTapPage } })
    act(() => root.findByType('TextInput' as never).props.onFocus())

    expect(onTapPage).toHaveBeenCalledTimes(1)
  })

  it('Given no voice, should focus the page without any transition', () => {
    const root = render()
    expect(() => act(() => root.findByType('TextInput' as never).props.onFocus())).not.toThrow()
  })

  it('Given the page field, should hold the reflection limit and let her words grow to the body ceiling', () => {
    expect(render().findByType('TextInput' as never).props).toMatchObject({
      maxLength: REFLECTION_MAX_LENGTH,
      maxFontSizeMultiplier: sizes.fontScaleCeiling.body,
      multiline: true,
      scrollEnabled: false,
    })
  })

  it('Given large text, should cap the page and the question line heights at their own ceilings for Android', () => {
    mocks.cappedLineHeights.length = 0
    render()

    expect(mocks.cappedLineHeights).toContainEqual([typography.reading.lineHeight, sizes.fontScaleCeiling.body])
    expect(mocks.cappedLineHeights).toContainEqual([typography.display.lineHeight, sizes.fontScaleCeiling.display])
  })

  it('Given the question above the scrolling page, should hold it at the display ceiling', () => {
    expect(render().findByType('Text' as never).props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.display)
  })

  it('Given the page field, should draw the caret and the selection in sage ink, the one accent on the page', () => {
    expect(render().findByType('TextInput' as never).props).toMatchObject({
      cursorColor: palettes.dark.sage.ink,
      selectionColor: palettes.dark.sage.ink,
    })
  })

  it('Given the keyboard lifts the page and the page shrinks, should follow the caret so it stays above the bar', () => {
    mocks.followCaret.mockClear()
    const scroll = render({ note: 'the sea' }).findByType('ScrollView' as never)

    scroll.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 390, height: 320 } } })

    expect(mocks.followCaret).toHaveBeenCalledTimes(1)
  })

  it('Given words on the page, should let the question recede to secondary ink', () => {
    const title = render({ note: 'the sea' }).findAllByType('Text' as never)[0]!

    expect(title.props.style).toContainEqual({ color: palettes.dark.text.secondary })
  })

  it('Given the page grows, should fade only the top edge of the scroll, in both themes', () => {
    expect(render().findByType('ScrollEdgeMask' as never).props).toMatchObject({ fadeStart: 0, everyScheme: true })
  })

  it.each<[PageRoom, string]>([
    ['nearing', 'entry.note.nearing-limit'],
    ['full', 'entry.note.at-limit'],
    ['over', 'entry.note.over-limit'],
  ])('Given the room is %s, should say so in a line rather than count characters', (room, key) => {
    expect(texts(render({ room }))).toContain(key)
  })

  it('Given room to spare, should say nothing about the limit', () => {
    const lines = texts(render())

    expect(lines).not.toContain('entry.note.nearing-limit')
    expect(lines).not.toContain('entry.note.at-limit')
  })

  it('Given an edit, should warn the words replace the old ones and say when they were kept on the phone', () => {
    const lines = texts(render({ editNotes: { warning: true, keptLocally: true } }))

    expect(lines).toContain('entry.edit.warning')
    expect(lines).toContain('entry.edit.draft-local')
  })

  it('Given no restored draft, should show no context line', () => {
    expect(render().findAllByType('ContextLine' as never)).toHaveLength(0)
  })

  it('Given a restored draft, should name it and offer to delete it', () => {
    const onDiscardDraft = vi.fn()
    const line = render({ onDiscardDraft }).findByType('ContextLine' as never)

    expect(line.props).toMatchObject({
      text: 'entry.compose.draft',
      action: { label: 'entry.compose.discard', accessibilityLabel: 'entry.compose.discard.a11y' },
    })
    line.props.action.onPress()
    expect(onDiscardDraft).toHaveBeenCalledTimes(1)
  })

  it('Given a draft just deleted, should offer to bring it back in place of the draft line', () => {
    const onUndoDiscard = vi.fn()
    const root = render({ onDiscardDraft: () => {}, onUndoDiscard })
    const notice = root.findByType('UndoNotice' as never)

    expect(root.findAllByType('ContextLine' as never)).toHaveLength(0)
    expect(notice.props).toMatchObject({
      message: 'entry.compose.discarded',
      actionLabel: 'entry.compose.discard.undo',
      actionAccessibilityLabel: 'entry.compose.discard.undo.a11y',
    })
    notice.props.onUndo()
    expect(onUndoDiscard).toHaveBeenCalledTimes(1)
  })
})

describe('[WritingFace] a page joined to the one saved today', () => {
  const SAVED = 'Lo de esta mañana.'
  const JOINED = { note: `${SAVED}\n\nY lo de ahora.`, broughtFrom: SAVED.length + 2 }

  it('Given the joined page, should say where her words went, with no action, in place of the draft line', () => {
    const line = render({ note: JOINED.note, joined: JOINED, onDiscardDraft: () => {} }).findByType('ContextLine' as never)

    expect(line.props.text).toBe('entry.compose.joined')
    expect(line.props.action).toBeUndefined()
  })

  it('Given a joined page longer than one page, should let the field hold every word so nothing is cut on Android', () => {
    const longer = 'x'.repeat(REFLECTION_MAX_LENGTH + 40)

    expect(render({ note: longer }).findByType('TextInput' as never).props.maxLength).toBe(longer.length)
  })

  it('Given the joined page laid out, should rest it where her new words start and put the caret at the end', () => {
    mocks.scrollTo.mockClear()
    mocks.setSelection.mockClear()
    const root = render({ note: JOINED.note, joined: JOINED })
    const ghost = root.findAllByType('Text' as never).find((node) => node.props.children === SAVED)!
    const page = root.findAllByType('View' as never).find((node) => typeof node.props.onLayout === 'function')!

    act(() => { page.props.onLayout({ nativeEvent: { layout: { x: 0, y: 120, width: 342, height: 400 } } }) })
    act(() => { ghost.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 342, height: 300 } } }) })

    const lineHeight = typography.reading.lineHeight
    expect(mocks.scrollTo).toHaveBeenCalledWith({ y: 120 + 300 + lineHeight - lineHeight * 2, animated: false })
    expect(mocks.setSelection).toHaveBeenCalledWith(JOINED.note.length, JOINED.note.length)
    expect(mocks.resting.at(-1)).toBe(true)
  })

  it('Given she writes on after the join, should let the page follow her caret again', () => {
    render({ note: `${JOINED.note} más`, joined: JOINED })

    expect(mocks.resting.at(-1)).toBe(false)
  })
})
