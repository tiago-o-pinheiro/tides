import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { HELD_PLACE_FONT_SCALE_CEILING, sizes, spacing } from '@tides/styleguide'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    useWindowDimensions: () => ({ width: 390, height: 844, scale: 3, fontScale: 1 }),
    Platform: { OS: 'ios', select: (spec: Record<string, unknown>) => spec.ios },
  }
})

vi.mock('react-native-reanimated', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  const transition = () => transition
  transition.duration = transition
  transition.easing = transition
  return {
    default: { View: primitive('AnimatedView') },
    FadeIn: transition,
    FadeOut: transition,
    Easing: { bezier: () => (progress: number) => progress },
  }
})

vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

import { EssaySheetFoot } from './essay-sheet-foot'

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>(
      (merged, entry) => ({ ...merged, ...flatten(entry) }),
      {},
    )
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const handlers = () => ({
  onKeep: vi.fn(),
  onUnkeep: vi.fn(),
  onDecline: vi.fn(),
})

const render = (isKept: boolean, keptFull: boolean) => {
  const spies = handlers()
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(EssaySheetFoot, { isKept, keptFull, ...spies }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  const labels = (): string[] =>
    rendered.root.findAllByType('QuietAction' as never).map((node) => node.props.label)
  return { tree: rendered, labels, ...spies }
}

const actionLabelled = (tree: TestRenderer.ReactTestRenderer, label: string) =>
  tree.root.findAllByType('QuietAction' as never).find((node) => node.props.label === label)

describe('[EssaySheetFoot]', () => {
  it('Given an essay not yet kept and room to keep it, should offer Keep this then Not for me', () => {
    expect(render(false, false).labels()).toEqual([
      'you.essay.action.keep',
      'you.essay.action.decline',
    ])
  })

  it('Given a kept essay, should offer only Stop keeping', () => {
    expect(render(true, false).labels()).toEqual(['you.essay.action.unkeep'])
    expect(render(true, true).labels()).toEqual(['you.essay.action.unkeep'])
  })

  it('Given two are already kept, should whisper why Keep is not offered and leave Not for me', () => {
    const { tree, labels } = render(false, true)

    expect(labels()).toEqual(['you.essay.action.decline'])
    const whisper = tree.root.findByType('Text' as never)
    expect(whisper.props.children).toBe('you.essay.full')
    expect(whisper.props.maxFontSizeMultiplier).toBe(HELD_PLACE_FONT_SCALE_CEILING)
  })

  it('Given the two words carry equal weight, should set both in secondary, not sage', () => {
    const { tree } = render(false, false)

    for (const action of tree.root.findAllByType('QuietAction' as never)) {
      expect(action.props.tone).toBe('secondary')
    }
  })

  it('Given each word, should hand its press to its own action', () => {
    const keepState = render(false, false)
    actionLabelled(keepState.tree, 'you.essay.action.keep')?.props.onPress()
    actionLabelled(keepState.tree, 'you.essay.action.decline')?.props.onPress()
    const keptState = render(true, false)
    actionLabelled(keptState.tree, 'you.essay.action.unkeep')?.props.onPress()

    expect(keepState.onKeep).toHaveBeenCalledTimes(1)
    expect(keepState.onDecline).toHaveBeenCalledTimes(1)
    expect(keepState.onUnkeep).not.toHaveBeenCalled()
    expect(keptState.onUnkeep).toHaveBeenCalledTimes(1)
  })

  it('Given every word, should explain what it does to a screen reader without changing its name', () => {
    const { tree } = render(false, false)

    expect(actionLabelled(tree, 'you.essay.action.keep')?.props.accessibilityHint).toBe(
      'you.essay.action.keep.a11y',
    )
    expect(actionLabelled(tree, 'you.essay.action.decline')?.props.accessibilityHint).toBe(
      'you.essay.action.decline.a11y',
    )
    expect(
      actionLabelled(render(true, false).tree, 'you.essay.action.unkeep')?.props
        .accessibilityHint,
    ).toBe('you.essay.action.unkeep.a11y')
  })

  it('Given the viewport must not move when the reader taps, should hold the same minimum height in every state', () => {
    for (const [isKept, keptFull] of [
      [false, false],
      [true, false],
      [false, true],
    ] as const) {
      const outer = render(isKept, keptFull).tree.root.findAllByType('View' as never)[0]

      expect(flatten(outer?.props.style).minHeight).toBe(sizes.touchTarget.min)
    }
  })

  it('Given two words that may wrap at the largest type, should space them by row and column', () => {
    const choices = render(false, false).tree.root.findAllByType('AnimatedView' as never)[0]

    expect(flatten(choices?.props.style).flexWrap).toBe('wrap')
    expect(flatten(choices?.props.style).columnGap).toBe(spacing[8])
    expect(flatten(choices?.props.style).rowGap).toBe(spacing[2])
  })
})
