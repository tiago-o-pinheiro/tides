import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Pressable: primitive('Pressable'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const chain = (): Record<string, unknown> => {
    const node: Record<string, unknown> = {}
    node.duration = () => node
    node.easing = () => node
    return node
  }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeIn: chain(),
    FadeOut: chain(),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../../common/hooks/use-press-fade', () => ({
  usePressFade: () => ({ contentStyle: {}, handlePressIn: () => {}, handlePressOut: () => {} }),
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../components/chapter-rubric', () => ({
  ChapterRubric: (props: Record<string, unknown>) =>
    createElement('ChapterRubric', props, props.children as ReactNode),
}))
vi.mock('./set-aside-line', () => ({
  SetAsideLine: (props: Record<string, unknown>) => createElement('SetAsideLine', props),
}))

import { AwarenessSetAside } from './awareness-set-aside'

const item = (key: string): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.lighter' },
  evidence: { count: 4, since: '2026-10-04' },
  state: 'set-aside',
  group: 'shifting',
})

const mount = (restoringKeys: readonly string[] = []) => {
  const onRestore = vi.fn()
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(AwarenessSetAside, {
        items: [item('a'), item('b')],
        restoringKeys,
        onRestore,
      }),
    )
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    onRestore,
    toggle: () => rendered.root.findByType('Pressable' as never),
    lines: () => rendered.root.findAllByType('SetAsideLine' as never),
  }
}

describe('[AwarenessSetAside]', () => {
  it('Given the disclosure is closed, should show the rubric and none of the lines', () => {
    const { rendered, lines, toggle } = mount()

    expect(rendered.root.findByType('ChapterRubric' as never).props.children).toBe('awareness.set-aside.title')
    expect(lines()).toHaveLength(0)
    expect(toggle().props.accessibilityState).toEqual({ expanded: false })
    expect(toggle().props.accessibilityHint).toBe('awareness.set-aside.a11y')
    expect(toggle().props.accessibilityRole).toBe('button')
  })

  it('Given the rubric is tapped, should open the lines inline, newest first, and say it is expanded', () => {
    const { toggle, lines } = mount()

    act(() => toggle().props.onPress())

    expect(lines().map((line) => line.props.impression.key)).toEqual(['a', 'b'])
    expect(toggle().props.accessibilityState).toEqual({ expanded: true })
  })

  it('Given it is tapped again, should close the lines', () => {
    const { toggle, lines } = mount()

    act(() => toggle().props.onPress())
    act(() => toggle().props.onPress())

    expect(lines()).toHaveLength(0)
  })

  it('Given a restore in its hold, should mark only that line as restored', () => {
    const { toggle, lines } = mount(['b'])
    act(() => toggle().props.onPress())

    expect(lines().map((line) => line.props.restored)).toEqual([false, true])
  })

  it('Given the lines\' callback, should hand it straight up', () => {
    const { toggle, lines, onRestore } = mount()
    act(() => toggle().props.onPress())

    lines()[0]?.props.onRestore('a')

    expect(onRestore).toHaveBeenCalledWith('a')
  })
})
