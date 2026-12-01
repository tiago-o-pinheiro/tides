import { createElement, type ReactElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { layout, sizes, spacing } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ width: 390 }))

vi.mock('react-native', () => ({
  View: 'View', Text: 'Text',
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  useWindowDimensions: () => ({ fontScale: 1, width: mocks.width }),
}))
vi.mock('react-native-reanimated', () => {
  const builder = { duration: () => builder, easing: () => builder, delay: () => builder }
  return {
    Easing: { bezier: () => (value: number) => value },
    FadeIn: builder, FadeInDown: builder, Keyframe: class { duration() { return this } },
    default: { View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children) },
  }
})
vi.mock('@tides/ui', () => ({ Button: (props: Record<string, unknown>) => createElement('Button', props), QuietAction: 'QuietAction', EmptyState: (props: Record<string, unknown>) => createElement('EmptyState', props), ExplainRow: 'ExplainRow' }))
vi.mock('@tides/ui/theme', async () => {
  const { darkColors } = await import('@tides/styleguide')
  return { useTheme: () => ({ scheme: 'dark', colors: darkColors }), byScheme: <T,>(factory: (colors: typeof darkColors) => T) => () => factory(darkColors) }
})
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../common/hooks/use-now-band', () => ({ useNowBand: () => 'tarde' }))
vi.mock('../../../../common/components/cell-image', () => ({
  CellFrame: (props: Record<string, unknown>) => createElement('CellFrame', props),
}))
import { EcosState } from './ecos-states'

const mount = (props: Parameters<typeof EcosState>[0]) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(createElement(EcosState, props)) })
  return tree
}
const mountNode = (node: ReactElement) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(node) })
  return tree
}
const texts = (tree: TestRenderer.ReactTestRenderer) => tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))

describe('[EcosState]', () => {
  it('Given loading, should render one soft line that exits with a keyframe', () => {
    const tree = mount({ kind: 'loading' })
    expect(texts(tree)).toEqual(['echoes.loading'])
    expect(tree.root.findByType('AnimatedView' as never).props.exiting).toBeDefined()
  })

  it('Given empty, should render the title, the lead and three explain rows with no cadence words', () => {
    const tree = mount({ kind: 'empty' })
    const state = tree.root.findByType('EmptyState' as never)
    const rows = tree.root.findAllByType('ExplainRow' as never)

    expect(state.props).toMatchObject({ title: 'echoes.empty.title', body: 'echoes.empty.lead' })
    expect(rows.map((row) => [row.props.glyph, row.props.title, row.props.line])).toEqual([
      ['theme', 'echoes.empty.themes.title', 'echoes.empty.themes.body'],
      ['thread', 'echoes.noticed.title', 'echoes.empty.noticed.body'],
      ['letter', 'echoes.empty.letter.title', 'echoes.empty.letter.body'],
    ])
    expect(state.props.action).toBeUndefined()
    expect(state.findAllByType('ExplainRow' as never)).toHaveLength(0)
    const list = rows[0]!.parent!
    expect(list.findAllByType('ExplainRow' as never)).toHaveLength(3)
    expect(list.props.style).toMatchObject({ marginTop: spacing[7], gap: spacing[6] })
    expect(list.props.style.alignSelf).toBeUndefined()
    expect(texts(tree)).toEqual([])
  })

  it('Given empty with readings off, should say so and offer the reading settings instead of the explain rows', () => {
    const onOpenReadingSettings = vi.fn()
    const tree = mount({ kind: 'empty', readingsOff: true, onOpenReadingSettings })
    const state = tree.root.findByType('EmptyState' as never)

    expect(state.props).toMatchObject({ title: 'echoes.empty.title', body: 'echoes.empty.readings-off' })
    expect(state.props.action.props).toMatchObject({ label: 'echoes.empty.readings-settings', onPress: onOpenReadingSettings })
    expect(tree.root.findAllByType('ExplainRow' as never)).toHaveLength(0)
  })

  it('Given empty, should hand the state a 16:9 frame for now and no word, as wide as the empty state allows', () => {
    const figure = mount({ kind: 'empty' }).root.findByType('EmptyState' as never).props.figure
    const tree = mountNode(figure)
    const frame = tree.root.findByType('CellFrame' as never)

    expect(frame.props).toMatchObject({
      cell: { band: 'tarde', word: 'sinpalabra' },
      aspectRatio: sizes.cellImage.frameAspect,
      radius: sizes.cellImage.frameRadius,
    })
    expect(tree.root.findByType('View' as never).props.style).toEqual({ width: sizes.emptyState.maxWidth })
  })

  it('Given a screen narrower than the empty state, should never let the frame spill into the gutters', () => {
    mocks.width = 320
    const figure = mount({ kind: 'empty' }).root.findByType('EmptyState' as never).props.figure
    mocks.width = 390

    expect(mountNode(figure).root.findByType('View' as never).props.style).toEqual({ width: 320 - layout.screenGutter * 2 })
  })

  it('Given error, should render the line and a retry that calls onRetry', () => {
    const onRetry = vi.fn()
    const tree = mount({ kind: 'error', onRetry })
    expect(texts(tree)).toEqual(['echoes.error'])
    const retry = tree.root.findByType('QuietAction' as never)
    expect(retry.props).toMatchObject({ label: 'echoes.retry', tone: 'secondary' })
    act(() => retry.props.onPress())
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('Given any state, should carry font ceilings', () => {
    for (const kind of ['loading', 'error'] as const) {
      const tree = mount({ kind })
      expect(tree.root.findAllByType('Text' as never).every((node) => typeof node.props.maxFontSizeMultiplier === 'number')).toBe(true)
    }
  })
})
