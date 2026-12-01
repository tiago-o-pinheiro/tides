import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { KeptWordsOnDay } from '../../../../../core/services/cache'

const mocks = vi.hoisted(() => ({
  share: vi.fn(),
  discardKeptWords: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: <T,>(styles: T) => styles },
    Share: { share: mocks.share },
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../../core/services/cache', () => ({ discardKeptWords: mocks.discardKeptWords }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../day-words', () => ({
  DayWords: (props: Record<string, unknown>) => createElement('DayWords', props),
}))

import { KeptWordsPlate } from './kept-words-plate'

const KEPT: KeptWordsOnDay = { note: 'Lo que escribí sin red.', ids: ['outbox-1', 'outbox-2'] }

const render = (onContinue?: (kept: KeptWordsOnDay) => void) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(createElement(KeptWordsPlate, { kept: KEPT, onContinue }))
  })
  return renderer.root
}

const action = (root: TestRenderer.ReactTestInstance, label: string) =>
  root.findAll((node) => node.type === ('QuietAction' as never) && node.props.label === label)[0]

const labels = (root: TestRenderer.ReactTestInstance) =>
  root.findAllByType('QuietAction' as never).map((node) => node.props.label as string)

const press = (node: TestRenderer.ReactTestInstance | undefined) => {
  act(() => {
    ;(node?.props.onPress as () => void)()
  })
}

describe('[KeptWordsPlate]', () => {
  beforeEach(() => {
    mocks.share.mockClear()
    mocks.discardKeptWords.mockClear()
  })

  it('Given words kept aside, should hold the line and her words together inside one plate, the words selectable for the OS copy', () => {
    const plate = render().findByType('Plate' as never)

    expect(plate.findByType('Text' as never).props.children).toBe('day.kept.line')
    expect(plate.findByType('DayWords' as never).props).toMatchObject({
      text: KEPT.note,
      readMoreLabel: 'day.read-all',
      selectable: true,
      surface: 'plate',
    })
  })

  it('Given the plate actions, should keep writing in secondary and let go in the tertiary ink made for the card', () => {
    const root = render(vi.fn())

    expect(action(root, 'day.kept.continue')?.props.tone).toBe('secondary')
    expect(action(root, 'day.kept.discard')?.props).toMatchObject({ tone: 'tertiary', surface: 'plate' })
  })

  it('Given words kept on a past day, should hold the same plate tones', () => {
    expect(action(render(), 'day.kept.discard')?.props).toMatchObject({ tone: 'tertiary', surface: 'plate' })
  })

  it('Given today, should offer to keep writing with these words, then «borrarlo», and nothing else', () => {
    const onContinue = vi.fn()
    const root = render(onContinue)

    expect(labels(root)).toEqual(['day.kept.continue', 'day.kept.discard'])
    press(action(root, 'day.kept.continue'))

    expect(onContinue).toHaveBeenCalledWith(KEPT)
  })

  it('Given a past day, should offer only «borrarlo» beside her selectable words', () => {
    expect(labels(render())).toEqual(['day.kept.discard'])
  })

  it('Given every action on either day, should never send her words through the share sheet', () => {
    const today = render(vi.fn())
    const pastDay = render()
    for (const root of [today, pastDay]) {
      for (const node of root.findAllByType('QuietAction' as never)) press(node)
    }

    expect(mocks.share).not.toHaveBeenCalled()
  })

  it('Given «borrarlo», should let exactly these kept words go, on any day', () => {
    press(action(render(vi.fn()), 'day.kept.discard'))
    press(action(render(), 'day.kept.discard'))

    expect(mocks.discardKeptWords).toHaveBeenCalledTimes(2)
    expect(mocks.discardKeptWords).toHaveBeenCalledWith(KEPT.ids)
    expect(action(render(), 'day.kept.discard')?.props.accessibilityLabel).toBe('day.kept.discard.a11y')
  })
})
