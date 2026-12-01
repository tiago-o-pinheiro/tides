import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  reduceMotion: false,
  readingSettled: true,
  extrasLoading: false,
  extrasRefreshing: false,
  reading: [] as Array<{ paused: boolean | undefined; hasEntry: boolean }>,
  extras: [] as Array<string | null>,
}))

vi.mock('react-native', () => ({
  View: (props: Record<string, unknown>) => createElement('View', props, props.children as never),
  StyleSheet: { create: (value: unknown) => value, absoluteFill: { position: 'absolute' } },
}))
vi.mock('react-native-reanimated', () => {
  const chain = (tag: string) => ({ tag, duration: () => chain(tag), easing: () => chain(tag) })
  return {
    default: { View: (props: Record<string, unknown>) => createElement('AnimatedView', props, props.children as never) },
    Easing: { bezier: () => (value: number) => value },
    FadeIn: chain('FadeIn'),
    FadeOut: chain('FadeOut'),
  }
})
vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('../../../day-page/day-page-skeleton', () => ({
  DayPageSkeleton: (props: Record<string, unknown>) => createElement('DayPageSkeleton', props),
}))
vi.mock('../../../day-page/hooks/use-day-reading', () => ({
  useDayReading: (args: { entry: unknown; paused?: boolean }) => {
    mocks.reading.push({ paused: args.paused, hasEntry: args.entry !== null })
    return { reading: { kind: 'none' }, settled: args.entry !== null && mocks.readingSettled }
  },
}))
vi.mock('../../../day-page/hooks/use-day-extras', () => ({
  useDayExtras: (args: { entryId: string | null }) => {
    mocks.extras.push(args.entryId)
    const initialFetchOut = args.entryId !== null && mocks.extrasLoading
    return {
      extras: null,
      isLoading: initialFetchOut || (args.entryId !== null && mocks.extrasRefreshing),
      settled: !initialFetchOut,
    }
  },
}))
vi.mock('../../compose-flow/styles', () => ({ styles: { flow: { flex: 1 } } }))

import { DayLoadGate } from './day-load-gate'

const ENTRY = { id: 'e1', reflection: 'words' } as Models.MoodEntry

const element = (entry: Models.MoodEntry | null) =>
  createElement(DayLoadGate, {
    entry,
    backLabel: 'Diario',
    onBack: vi.fn(),
    children: entry !== null ? createElement('Page', { id: entry.id }) : null,
  })

const mount = (entry: Models.MoodEntry | null) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(element(entry))
  })
  return tree
}

const count = (tree: TestRenderer.ReactTestRenderer, type: string) => tree.root.findAllByType(type as never).length
const animated = (tree: TestRenderer.ReactTestRenderer, key: string) =>
  tree.root.findAllByType('AnimatedView' as never).find((node) => node.props.entering !== undefined || node.props.exiting !== undefined || key === '')

describe('[DayLoadGate]', () => {
  beforeEach(() => {
    mocks.reduceMotion = false
    mocks.readingSettled = true
    mocks.extrasLoading = false
    mocks.extrasRefreshing = false
    mocks.reading.length = 0
    mocks.extras.length = 0
  })

  it('Given the entry has not arrived, should show the skeleton from the first frame with the back label', () => {
    const tree = mount(null)

    expect(count(tree, 'Page')).toBe(0)
    expect(tree.root.findByType('DayPageSkeleton' as never).props).toMatchObject({ backLabel: 'Diario' })
  })

  it('Given the entry is in but the first reading fetch is out, should keep the skeleton', () => {
    mocks.readingSettled = false
    const tree = mount(ENTRY)

    expect(count(tree, 'Page')).toBe(0)
    expect(count(tree, 'DayPageSkeleton')).toBe(1)
  })

  it('Given the entry and the reading settled but the extras are out, should keep the skeleton', () => {
    mocks.extrasLoading = true
    const tree = mount(ENTRY)

    expect(count(tree, 'Page')).toBe(0)
    expect(count(tree, 'DayPageSkeleton')).toBe(1)
  })

  it('Given the entry, the extras and the reading all settle, should swap to the page once, with one fade-in and a fade-out for the skeleton', () => {
    mocks.readingSettled = false
    const tree = mount(null)
    expect(animated(tree, '')?.props.exiting).toMatchObject({ tag: 'FadeOut' })

    act(() => tree.update(element(ENTRY)))
    expect(count(tree, 'Page')).toBe(0)

    mocks.readingSettled = true
    act(() => tree.update(element(ENTRY)))

    expect(count(tree, 'Page')).toBe(1)
    expect(count(tree, 'DayPageSkeleton')).toBe(0)
    expect(tree.root.findByType('Page' as never).parent?.props.entering).toMatchObject({ tag: 'FadeIn' })
  })

  it('Given the day and its data are already cached, should show the page on the first frame with no skeleton and no fade', () => {
    const tree = mount(ENTRY)

    expect(count(tree, 'DayPageSkeleton')).toBe(0)
    expect(tree.root.findByType('Page' as never).props.id).toBe('e1')
    expect(tree.root.findByType('Page' as never).parent?.props.entering).toBeUndefined()
  })

  it('Given cached extras with a refresh in flight, should show the page on the first frame with no skeleton', () => {
    mocks.extrasRefreshing = true
    const tree = mount(ENTRY)

    expect(count(tree, 'DayPageSkeleton')).toBe(0)
    expect(count(tree, 'Page')).toBe(1)
  })

  it('Given Reduce Motion, should swap with no fade in either direction', () => {
    mocks.reduceMotion = true
    mocks.readingSettled = false
    const tree = mount(ENTRY)
    expect(animated(tree, '')?.props.exiting).toBeUndefined()

    mocks.readingSettled = true
    act(() => tree.update(element(ENTRY)))

    expect(tree.root.findByType('Page' as never).parent?.props.entering).toBeUndefined()
  })

  it('Given the page is showing, should hand the reading and extras requests to the page by pausing its own', () => {
    mount(ENTRY)

    expect(mocks.reading.at(-1)).toEqual({ paused: true, hasEntry: true })
    expect(mocks.extras.at(-1)).toBeNull()
  })

  it('Given the entry is still out, should request nothing', () => {
    mount(null)

    expect(mocks.extras.every((id) => id === null)).toBe(true)
  })
})
