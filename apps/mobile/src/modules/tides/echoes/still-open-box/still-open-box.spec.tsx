import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { duration, palettes } from '@tides/styleguide'

const env = vi.hoisted(() => ({
  drop: vi.fn(async () => true),
  keptDrop: vi.fn(async () => true),
  resume: vi.fn(),
  kept: { thread: null as { sourceEntryId: string } | null },
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), StyleSheet: { create: (styles: unknown) => styles }, Platform: { OS: 'ios' } }
})
vi.mock('react-native-reanimated', () => ({
  default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as ReactNode) },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  BoxRule: () => createElement('BoxRule'),
  BoxHeader: (props: Record<string, unknown>) => createElement('BoxHeader', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  Plate: (props: Record<string, unknown>) => createElement('Plate', props, props.children as ReactNode),
  UndoNotice: (props: Record<string, unknown>) => createElement('UndoNotice', props),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
  byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) => (vars ? `${key}(${Object.values(vars).join('|')})` : key),
  useLanguage: () => ({ language: 'en' }),
}))
vi.mock('../../hooks/use-kept-thread', () => ({ useKeptThread: () => ({ thread: env.kept.thread, drop: env.keptDrop }) }))
vi.mock('../../components/day-page/hooks/use-thread-choice', () => ({ useThreadChoice: () => ({ drop: env.drop, resume: env.resume }) }))
vi.mock('../../hooks/journey-date', () => ({ formatCapturedDateLabel: () => 'Tue 4 Nov' }))
vi.mock('../hooks/use-box-crossfade', () => ({ useBoxCrossfade: () => ({}) }))
vi.mock('../hooks/use-box-layout', () => ({ useBoxLayout: () => ({}) }))
vi.mock('./thread-block', () => ({ ThreadBlock: (props: Record<string, unknown>) => createElement('ThreadBlock', props) }))

import { StillOpenBox } from './still-open-box'

const item = (id: string, label: string, state: 'open' | 'kept' = 'open'): Models.OpenThread => ({
  sourceEntryId: id,
  label,
  state,
  threadId: null,
  capturedAt: '2026-11-04T20:00:00.000Z',
})

const A = item('a', 'whether the lease gets renewed')
const B = item('b', 'calling the clinic')

const mount = (items: Models.OpenThread[], onResume = vi.fn()) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(StillOpenBox, { items, onResume }))
  })
  return { tree, root: tree.root, onResume, rerender: (next: Models.OpenThread[]) => act(() => tree.update(createElement(StillOpenBox, { items: next, onResume }))) }
}

const blocks = (root: TestRenderer.ReactTestInstance) => root.findAllByType('ThreadBlock' as never)
const notices = (root: TestRenderer.ReactTestInstance) => root.findAllByType('UndoNotice' as never)

describe('[StillOpenBox]', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    env.drop.mockReset().mockResolvedValue(true)
    env.keptDrop.mockReset().mockResolvedValue(true)
    env.resume.mockReset()
    env.kept.thread = null
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given open threads, should title the box, glyph it and stack at most two with a rule between', () => {
    const { root } = mount([A, B, item('c', 'third')])

    expect(root.findByType('BoxHeader' as never).props.title).toBe('echoes.open.title')
    expect(blocks(root).map((block) => block.props.label)).toEqual(['Whether the lease gets renewed', 'Calling the clinic'])
    expect(root.findAllByType('BoxRule' as never)).toHaveLength(1)
  })

  it('Given no threads, should draw no box', () => {
    expect(mount([]).root.findAllByType('Plate' as never)).toHaveLength(0)
  })

  it('Given Continue writing, should resume through the shipped choice and hand the thread over', async () => {
    env.resume.mockResolvedValue({ threadId: 't1', label: 'Lease' })
    const { root, onResume } = mount([A])

    await act(async () => blocks(root)[0]!.props.onContinue())

    expect(onResume).toHaveBeenCalledWith({ threadId: 't1', label: 'Lease', sourceEntryId: 'a' })
  })

  it('Given Let it go, should swap the thread for the undo notice in its place and delete nothing yet', () => {
    const { root } = mount([A, B])

    act(() => blocks(root)[0]!.props.onLetGo())

    expect(notices(root)).toHaveLength(1)
    expect(notices(root)[0]!.props).toMatchObject({
      message: 'echoes.open.dropped(Whether the lease gets renewed)',
      actionLabel: 'echoes.open.undo',
      actionAccessibilityLabel: 'echoes.open.undo.a11y(Whether the lease gets renewed)',
      fading: false,
    })
    expect(blocks(root)).toHaveLength(1)
    expect(env.drop).not.toHaveBeenCalled()
  })

  it('Given Undo, should bring the thread back in place and never delete', async () => {
    const { root } = mount([A])
    act(() => blocks(root)[0]!.props.onLetGo())

    act(() => notices(root)[0]!.props.onUndo())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(blocks(root)).toHaveLength(1)
    expect(notices(root)).toHaveLength(0)
    expect(env.drop).not.toHaveBeenCalled()
  })

  it('Given the window closes, should delete exactly once and remove the row for good', async () => {
    const { root, rerender } = mount([A, B])
    act(() => blocks(root)[0]!.props.onLetGo())

    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    expect(env.drop).toHaveBeenCalledTimes(1)
    expect(blocks(root).map((block) => block.props.label)).toEqual(['Calling the clinic'])
    rerender([A, B])
    expect(blocks(root).map((block) => block.props.label)).toEqual(['Calling the clinic'])
  })

  it('Given a kept thread, should let it go through the kept thread call', async () => {
    env.kept.thread = { sourceEntryId: 'a' }
    const { root } = mount([A])
    act(() => blocks(root)[0]!.props.onLetGo())

    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    expect(env.keptDrop).toHaveBeenCalledTimes(1)
    expect(env.drop).not.toHaveBeenCalled()
  })

  it('Given the box unmounts inside the window, should send nothing and leave the thread', async () => {
    const { root, tree } = mount([A])
    act(() => blocks(root)[0]!.props.onLetGo())

    act(() => tree.unmount())
    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold * 2)
    })

    expect(env.drop).not.toHaveBeenCalled()
  })

  it('Given a second Let it go, should settle the first at once so two bars never show', async () => {
    const { root } = mount([A, B])
    act(() => blocks(root)[0]!.props.onLetGo())

    await act(async () => blocks(root)[0]!.props.onLetGo())

    expect(env.drop).toHaveBeenCalledTimes(1)
    expect(notices(root)).toHaveLength(1)
  })

  it('Given the delete fails, should bring the thread back open', async () => {
    env.drop.mockResolvedValue(false)
    const { root } = mount([A])
    act(() => blocks(root)[0]!.props.onLetGo())

    await act(async () => {
      vi.advanceTimersByTime(duration.threadUndoHold)
    })

    expect(blocks(root)).toHaveLength(1)
    expect(notices(root)).toHaveLength(0)
  })

  it('Given a refetch while the undo window is open, should keep the notice and not draw the thread again', () => {
    const { root, rerender } = mount([A, B])
    act(() => blocks(root)[0]!.props.onLetGo())

    rerender([A, B])

    expect(notices(root)).toHaveLength(1)
    expect(blocks(root)).toHaveLength(1)
  })
})
