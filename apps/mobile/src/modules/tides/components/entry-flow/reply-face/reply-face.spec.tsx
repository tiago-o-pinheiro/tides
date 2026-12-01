import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'
import { palettes, sizes } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ regionStyle: { paddingBottom: 360 }, barStyle: { bottom: 300 }, followCaret: vi.fn() }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return { View: primitive('View'), Text: primitive('Text'), TextInput: primitive('TextInput'), ScrollView: primitive('ScrollView'), StyleSheet: { create: (value: unknown) => value } }
})
vi.mock('react-native-reanimated', () => ({ default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) }, Easing: { bezier: () => (value: number) => value } }))
vi.mock('@tides/ui', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) => createElement(name, props, props.children as never)
  return { Button: primitive('Button'), Plate: primitive('Plate'), QuietAction: primitive('QuietAction'), ScrollEdgeMask: primitive('ScrollEdgeMask') }
})
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return { useTheme: () => ({ colors: palettes.dark, scheme: 'dark', isLight: false }), byScheme: (build: (colors: unknown) => unknown) => () => build(palettes.dark) }
})
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (height: number) => height }))
vi.mock('../../../../../common/hooks/use-keyboard-edge', () => ({ useKeyboardEdge: () => ({ keyboardHeight: 300, keyboardMs: 200 }) }))
vi.mock('../../../../../core/services/theme-preference', () => ({ keyboardAppearanceFor: () => 'dark', useThemePreference: () => ({ scheme: 'dark', isPinned: false }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../you/hooks/use-scroll-offset', () => ({ useScrollOffset: () => ({ scrollY: { value: 0 }, handleScroll: () => {} }) }))
vi.mock('../../surface-top-bar', () => ({ SurfaceTopBar: (props: Record<string, unknown>) => createElement('SurfaceTopBar', props) }))
vi.mock('../accessory-bar', () => ({ AccessoryBar: (props: Record<string, unknown>) => createElement('AccessoryBar', props, props.children as never) }))
vi.mock('../hooks/use-accessory-lift', () => ({ useAccessoryLift: () => ({ lift: 300, barStyle: mocks.barStyle, regionStyle: mocks.regionStyle }) }))
vi.mock('../writing-face/hooks/use-page-field', () => ({ usePageField: () => ({ inputRef: { current: null }, scrollRef: { current: null }, handleSelectionChange: () => {}, followCaret: mocks.followCaret }) }))

import { ReplyFace } from './reply-face'

type Props = Parameters<typeof ReplyFace>[0]
const render = (overrides: Partial<Props> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  const handlers = { onChangeText: vi.fn(), onSend: vi.fn(), onCancel: vi.fn() }
  act(() => { renderer = TestRenderer.create(createElement(ReplyFace, {
    draft: { entryId: 'e1', turn: 1, text: '', offline: false },
    reading: { title: 'title', paragraphs: ['first paragraph', 'last paragraph'], question: 'a question?' },
    answer: 'turn one echo', canReply: true, ...handlers, ...overrides,
  })) })
  return { root: renderer.root, handlers }
}
const texts = (root: TestRenderer.ReactTestInstance) => root.findAllByType('Text' as never).map((node) => node.props.children)

describe('[ReplyFace]', () => {
  it('shows only the last reading paragraph and question for turn 1, with Reply as the commit', () => {
    const { root } = render()
    expect(texts(root)).toEqual(['last paragraph', 'a question?'])
    expect(root.findByType('Button' as never).props.label).toBe('reply.compose.send')
    expect(root.findByType('Plate' as never).findAllByType('Text' as never)).toHaveLength(2)
    const [paragraph, question] = root.findAllByType('Text' as never)
    expect(Object.assign({}, ...paragraph?.props.style)).toMatchObject({ color: palettes.dark.text.tertiaryOnSurface })
    expect(Object.assign({}, ...question?.props.style)).toMatchObject({ color: palettes.dark.text.primary })
  })

  it('shows only the first answer for turn 2, with Add as the commit', () => {
    const { root } = render({ draft: { entryId: 'e1', turn: 2, text: '', offline: false } })
    expect(texts(root)).toEqual(['turn one echo'])
    expect(root.findByType('Button' as never).props.label).toBe('reply.compose.send.2')
    expect(Object.assign({}, ...root.findByType('Text' as never).props.style)).toMatchObject({ color: palettes.dark.text.primary })
  })

  it.each([null, ''])('omits the context plate when turn 2 has no answer (%s)', (answer) => {
    const { root } = render({ draft: { entryId: 'e1', turn: 2, text: '', offline: false }, answer })
    expect(root.findAllByType('Plate' as never)).toHaveLength(0)
    expect(root.findByType('TextInput' as never)).toBeDefined()
  })

  it('keeps the plate when only the question is present', () => {
    const { root } = render({ reading: { title: 'title', paragraphs: [], question: 'a question?' } })
    expect(root.findByType('Plate' as never).findByType('Text' as never).props.children).toBe('a question?')
  })

  it('uses the one placeholder and enforces the 1,000 cap with body font ceilings', () => {
    const { root } = render()
    expect(root.findByType('TextInput' as never).props).toMatchObject({
      maxLength: Models.REPLY_TEXT_MAX_LENGTH, placeholder: 'reply.compose.placeholder',
      multiline: true, scrollEnabled: false, maxFontSizeMultiplier: sizes.fontScaleCeiling.body,
    })
    expect(root.findByType('Button' as never).props.disabled).toBe(true)
    for (const text of root.findAllByType('Text' as never)) expect(text.props.maxFontSizeMultiplier).toBeDefined()
  })

  it.each([
    [899, null, null], [900, '…', 'reply.compose.cap.near'], [1000, '… ·', 'reply.compose.cap.full'],
  ])('shows the cap readout at %i characters', (count, glyph, line) => {
    const { root } = render({ draft: { entryId: 'e1', turn: 1, text: 'x'.repeat(count), offline: false } })
    const note = root.findAllByType('Text' as never).find((node) => node.props.accessibilityLabel === line)
    if (line === null) expect(note).toBeUndefined()
    else expect(note?.props.children).toEqual([glyph, ' ', line])
  })

  it('keeps typed text visible with the offline line and lets cancel leave without confirmation', () => {
    const { root, handlers } = render({ draft: { entryId: 'e1', turn: 1, text: 'still here', offline: true } })
    expect(root.findByType('TextInput' as never).props.value).toBe('still here')
    expect(texts(root)).toContain('reply.compose.offline')
    act(() => root.findByType('QuietAction' as never).props.onPress())
    expect(handlers.onCancel).toHaveBeenCalledOnce()
    expect(handlers.onSend).not.toHaveBeenCalled()
  })

  it('holds the field and commit still while checking the connection, leaving cancel available', () => {
    const { root } = render({ draft: { entryId: 'e1', turn: 1, text: 'sending', offline: false, checking: true } })
    expect(root.findByType('TextInput' as never).props.editable).toBe(false)
    expect(root.findByType('Button' as never).props.disabled).toBe(true)
    expect(root.findByType('QuietAction' as never).props.disabled).not.toBe(true)
  })

  it('keeps closed reply text selectable with commit disabled and cancel available', () => {
    const { root, handlers } = render({ canReply: false, draft: { entryId: 'e1', turn: 1, text: 'mis palabras', offline: false } })
    expect(root.findByType('TextInput' as never).props).toMatchObject({ value: 'mis palabras', editable: true })
    expect(root.findByType('Button' as never).props.disabled).toBe(true)
    act(() => root.findByType('QuietAction' as never).props.onPress())
    expect(handlers.onCancel).toHaveBeenCalledOnce()
  })

  it('uses the composer keyboard lift for both the field region and the AccessoryBar', () => {
    const { root } = render()
    expect(root.findByType('AnimatedView' as never).props.style).toContain(mocks.regionStyle)
    expect(root.findByType('AccessoryBar' as never).props).toMatchObject({ barStyle: mocks.barStyle, lift: 300 })
    expect(root.findByType('ScrollView' as never).props.keyboardShouldPersistTaps).toBe('handled')
    expect(root.findByType('TextInput' as never).props.onContentSizeChange).toBe(mocks.followCaret)
  })
})
