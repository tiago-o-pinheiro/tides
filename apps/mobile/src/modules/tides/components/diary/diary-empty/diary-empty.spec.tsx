import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { darkColors, sizes } from '@tides/styleguide'

const screen = vi.hoisted(() => ({ width: 390 }))
vi.mock('react-native', () => ({
  View: 'View',
  useWindowDimensions: () => screen,
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (t: number) => t } }))
vi.mock('@tides/ui', () => ({
  Button: (props: { trailingGlyph?: ReactNode }) => createElement('Button', props, props.trailingGlyph),
  EmptyState: (props: { figure?: ReactNode; action?: ReactNode }) =>
    createElement('EmptyState', props, props.figure, props.action),
  ChromeGlyph: 'ChromeGlyph',
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
}))
vi.mock('../../../../../common/components', () => ({}))
vi.mock('../../../../../common/components/cell-image', () => ({ CellFrame: 'CellFrame' }))
vi.mock('../../../../../common/hooks/use-now-band', () => ({ useNowBand: () => 'tarde' }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { DiaryEmpty } from './diary-empty'

const mount = (onGoToday = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(DiaryEmpty, { onGoToday }))
  })
  return tree
}

describe('[DiaryEmpty]', () => {
  it('Given no entries, should say what the Diario holds', () => {
    const state = mount().root.findByType('EmptyState' as never)

    expect(state.props).toMatchObject({ title: 'journey.empty.line1', body: 'journey.empty.body' })
  })

  it('Given the empty Diario, should frame the sinpalabra cover for now at 16:9 and radius 16, as wide as the empty state', () => {
    const tree = mount()
    const frame = tree.root.findByType('CellFrame' as never)

    expect(frame.props).toMatchObject({
      cell: { band: 'tarde', word: 'sinpalabra' },
      aspectRatio: 16 / 9,
      radius: 16,
    })
    expect(frame.parent!.props.style.width).toBe(sizes.emptyState.maxWidth)
  })

  it('Given a screen narrower than the empty state, should cap the figure by the screen', () => {
    screen.width = 280
    const frame = mount().root.findByType('CellFrame' as never)
    screen.width = 390

    expect(frame.parent!.props.style.width).toBeLessThan(sizes.emptyState.maxWidth)
  })

  it('Given the empty Diario, should offer a standard primary «Ir a Hoy» with the write glyph', () => {
    const button = mount().root.findByType('Button' as never)

    expect(button.props).toMatchObject({ label: 'journey.empty.cta' })
    expect(button.findByType('ChromeGlyph' as never).props.name).toBe('write')
  })

  it('Given a tap on the button, should only go to Today', () => {
    const onGoToday = vi.fn()
    const button = mount(onGoToday).root.findByType('Button' as never)

    act(() => button.props.onPress())

    expect(onGoToday).toHaveBeenCalledTimes(1)
  })
})
