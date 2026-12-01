import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import type { KeptDreamWordsOnNight } from '../../../../../core/services/cache'

const mocks = vi.hoisted(() => ({ announce: vi.fn() }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
    AccessibilityInfo: { announceForAccessibility: mocks.announce },
  }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, (props as { children?: unknown }).children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../day-page/day-words', () => ({ DayWords: (props: Record<string, unknown>) => createElement('DayWords', props) }))

import { DreamWordsPlate } from './dream-words-plate'

const KEPT: KeptDreamWordsOnNight = { note: 'otro tramo del sueño', ids: ['outbox:1'], records: {} }

const render = (props: Partial<Parameters<typeof DreamWordsPlate>[0]>) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DreamWordsPlate, { kept: KEPT, hasLetGo: false, onLetGo: vi.fn(), onUndo: vi.fn(), ...props }),
    )
  })
  return renderer.root
}
const labels = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('QuietAction' as never).map((node) => node.props.label as string)

describe('[DreamWordsPlate]', () => {
  it('Given kept dream words, should hold the dream line and the words in one plate', () => {
    const root = render({})
    expect(root.findByType('Text' as never).props.children).toBe('dream.kept.line')
    expect(root.findByType('DayWords' as never).props.text).toBe(KEPT.note)
  })

  it('Given an editable dream, should offer continue then letting go', () => {
    const onContinue = vi.fn()
    const root = render({ onContinue })
    expect(labels(root)).toEqual(['day.kept.continue', 'day.kept.discard'])
    act(() => root.findAllByType('QuietAction' as never)[0]!.props.onPress())
    expect(onContinue).toHaveBeenCalled()
  })

  it('Given no continue, should offer only letting go', () => {
    expect(labels(render({}))).toEqual(['day.kept.discard'])
  })

  it('Given the words were let go, should say so and offer undo', () => {
    const onUndo = vi.fn()
    const root = render({ kept: null, hasLetGo: true, onUndo })
    expect(root.findByType('Text' as never).props.children).toBe('dream.kept.removed')
    expect(mocks.announce).toHaveBeenCalledWith('dream.kept.removed')
    act(() => root.findByType('QuietAction' as never).props.onPress())
    expect(onUndo).toHaveBeenCalled()
  })

  it('Given nothing kept and nothing let go, should render nothing', () => {
    expect(render({ kept: null }).findAllByType('Text' as never)).toHaveLength(0)
  })
})
