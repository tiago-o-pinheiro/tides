import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { darkColors } from '@tides/styleguide'
import { DREAM_TEXT_MAX_LENGTH } from '@tides/models'

const mocks = vi.hoisted(() => ({
  commit: vi.fn(async (_change: unknown) => {}),
  saveArgs: null as { onSaved: (dream: unknown) => void; onError: () => void } | null,
  isPending: false,
  hazeShow: vi.fn(),
  keyboardDismiss: vi.fn(),
}))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View', ScrollView: 'ScrollView', TextInput: 'TextInput',
  Keyboard: { dismiss: mocks.keyboardDismiss },
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  default: { View: 'AnimatedView' },
}))
vi.mock('@tides/ui', () => ({
  Button: 'Button',
  ScrollEdgeMask: (props: { children?: ReactNode }) => createElement('ScrollEdgeMask', props, props.children),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', isLight: false, colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
vi.mock('../../../../common/components', () => ({  useHaze: () => ({ show: mocks.hazeShow }),
}))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (value: number) => value }))
vi.mock('../../../../common/hooks/use-keyboard-edge', () => ({ useKeyboardEdge: () => ({ keyboardHeight: 0, keyboardMs: 0 }) }))
vi.mock('../../../../core/services/theme-preference', () => ({
  keyboardAppearanceFor: () => 'dark',
  useThemePreference: () => ({ scheme: 'dark', isPinned: false }),
}))
vi.mock('../../../../core/services/cache', () => ({
  readDreamWords: () => null,
  dreamWordsOn: () => null,
  discardDreamWords: vi.fn(),
}))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../you/hooks/use-scroll-offset', () => ({ useScrollOffset: () => ({ scrollY: { value: 0 }, handleScroll: vi.fn() }) }))
vi.mock('../entry-flow/accessory-bar', () => ({ AccessoryBar: (props: { children?: ReactNode }) => createElement('AccessoryBar', props, props.children) }))
vi.mock('../entry-flow/hooks/use-accessory-lift', () => ({ useAccessoryLift: () => ({ lift: 0, barStyle: {}, regionStyle: {} }) }))
vi.mock('../entry-flow/hooks/use-full-page-haptic', () => ({ useFullPageHaptic: () => {} }))
vi.mock('../entry-flow/hooks/use-hardware-back', () => ({ useHardwareBack: () => {} }))
vi.mock('../entry-flow/writing-face/hooks/use-page-field', () => ({
  usePageField: () => ({ inputRef: { current: null }, scrollRef: { current: null }, handleSelectionChange: vi.fn(), followCaret: vi.fn() }),
}))
vi.mock('../surface-top-bar', () => ({ SurfaceTopBar: 'SurfaceTopBar' }))
vi.mock('./dream-word-row', () => ({ DreamWordRow: 'DreamWordRow' }))
vi.mock('./hooks/use-dream-save', () => ({
  useDreamSave: (args: { onSaved: (dream: unknown) => void; onError: () => void }) => {
    mocks.saveArgs = args
    return { commit: mocks.commit, isPending: mocks.isPending, target: null }
  },
}))

import { DreamComposer } from './dream-composer'

const mounted: TestRenderer.ReactTestRenderer[] = []
afterEach(() => { act(() => mounted.splice(0).forEach((tree) => tree.unmount())) })

const mount = (props: Partial<Parameters<typeof DreamComposer>[0]> = {}) => {
  const onSaved = vi.fn()
  const onClose = vi.fn()
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DreamComposer, { nightDayKey: '2026-10-15', onSaved, onClose, ...props }))
  })
  mounted.push(tree)
  return { tree, onSaved, onClose }
}
const input = (tree: TestRenderer.ReactTestRenderer) => tree.root.findByType('TextInput' as never)
const save = (tree: TestRenderer.ReactTestRenderer) => tree.root.findByType('Button' as never)
const row = (tree: TestRenderer.ReactTestRenderer) => tree.root.findByType('DreamWordRow' as never)
const write = (tree: TestRenderer.ReactTestRenderer, text: string) => act(() => input(tree).props.onChangeText(text))
const choose = (tree: TestRenderer.ReactTestRenderer, slot: number) => act(() => row(tree).props.onChange(slot))

describe('[DreamComposer]', () => {
  beforeEach(() => {
    mocks.commit.mockClear()
    mocks.hazeShow.mockClear()
    mocks.isPending = false
  })

  it('blocks a mounted dream composer after terms become read-only', () => {
    const props = { nightDayKey: '2026-10-15', onSaved: vi.fn(), onClose: vi.fn() }
    const { tree } = mount(props)
    write(tree, 'a field of water')
    choose(tree, 3)
    act(() => tree.update(createElement(DreamComposer, { ...props, readOnly: true })))
    expect(save(tree).props.disabled).toBe(true)
    expect(input(tree).props.editable).toBe(false)
    act(() => save(tree).props.onPress())
    expect(mocks.commit).not.toHaveBeenCalled()
  })

  it('Given nothing written, should keep Guardar quiet and not interactive', () => {
    const { tree } = mount()

    expect(save(tree).props.disabled).toBe(true)
    expect(save(tree).props.variant).toBe('secondary')
  })

  it('Given text but no word, should keep Guardar disabled', () => {
    const { tree } = mount()

    write(tree, 'a field of water')

    expect(save(tree).props.disabled).toBe(true)
  })

  it('Given a word but no text, should keep Guardar disabled', () => {
    const { tree } = mount()

    choose(tree, 3)

    expect(save(tree).props.disabled).toBe(true)
  })

  it('Given blank spaces and a word, should keep Guardar disabled', () => {
    const { tree } = mount()

    write(tree, '   \n ')
    choose(tree, 1)

    expect(save(tree).props.disabled).toBe(true)
  })

  it('Given text and a word, should enable Guardar as the primary commit and save both', () => {
    const { tree } = mount()

    write(tree, 'a field of water')
    choose(tree, 3)
    act(() => save(tree).props.onPress())

    expect(save(tree).props.variant).toBe('primary')
    expect(mocks.commit).toHaveBeenCalledWith({ moodSlot: 3, descriptor: 'today.mood.3', text: 'a field of water' })
  })

  it('Given the dream field, should cap it at 5,000 characters', () => {
    const { tree } = mount()

    expect(DREAM_TEXT_MAX_LENGTH).toBe(5000)
    expect(input(tree).props.maxLength).toBe(5000)
  })

  it('Given a dream of exactly 5,000 characters and a word, should save it whole', () => {
    const { tree } = mount()
    const full = 'a'.repeat(5000)

    write(tree, full)
    choose(tree, 0)
    act(() => save(tree).props.onPress())

    expect(mocks.commit).toHaveBeenCalledWith(expect.objectContaining({ text: full }))
  })

  it('Given the layout, should scroll only the text body and keep the word row and the Guardar bar outside it', () => {
    const { tree } = mount()
    const scroll = tree.root.findByType('ScrollView' as never)

    expect(scroll.findAllByType('TextInput' as never)).toHaveLength(1)
    expect(scroll.findAllByType('DreamWordRow' as never)).toHaveLength(0)
    expect(scroll.findAllByType('AccessoryBar' as never)).toHaveLength(0)
    expect(tree.root.findAllByType('AccessoryBar' as never)).toHaveLength(1)
  })

  it('Given a save that fails, should keep the words and the word and tell the person quietly', () => {
    const { tree } = mount()
    write(tree, 'a field of water')
    choose(tree, 2)

    act(() => mocks.saveArgs!.onError())

    expect(input(tree).props.value).toBe('a field of water')
    expect(row(tree).props.value).toBe(2)
    expect(mocks.hazeShow).toHaveBeenCalledWith(expect.objectContaining({ message: 'entry.error.save.haze', tone: 'unmet' }))
  })

  it('Given a successful save, should hand the dream back and show no save haze', () => {
    const { tree, onSaved } = mount()
    const saved = { id: 'dream-1', localDayKey: '2026-10-15' }

    act(() => mocks.saveArgs!.onSaved(saved))

    expect(onSaved).toHaveBeenCalledWith(saved)
    expect(mocks.hazeShow).not.toHaveBeenCalled()
    expect(tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))).not.toContain('entry.dream.saved.haze')
  })

  it('Given a save in flight, should not let the person close the page', () => {
    mocks.isPending = true
    const { tree, onClose } = mount()

    act(() => tree.root.findByType('SurfaceTopBar' as never).props.onPress())

    expect(onClose).not.toHaveBeenCalled()
  })

  it('Given the words empty, should close with the quiet label and keep nothing behind', () => {
    const { tree, onClose } = mount()

    expect(tree.root.findByType('SurfaceTopBar' as never).props.label).toBe('entry.compose.close')
    act(() => tree.root.findByType('SurfaceTopBar' as never).props.onPress())

    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
