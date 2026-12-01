import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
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
    LinearTransition: chain(),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('@tides/ui', () => ({
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('../../../../awareness/lib/render-impression', () => ({
  renderImpression: () => ({ parts: [], sentence: 'Your days seem lighter.', evidence: '' }),
}))

import { typography } from '@tides/styleguide'
import { SetAsideLine } from './set-aside-line'

const IMPRESSION: Models.AwarenessImpression = {
  key: 'shift:mood.weight:lower',
  sentence: { template: 'shift.lighter' },
  evidence: { count: 4, since: '2026-10-04' },
  state: 'set-aside',
  group: 'shifting',
}

const mount = (restored: boolean) => {
  const onRestore = vi.fn()
  const element = (value: boolean) =>
    createElement(SetAsideLine, { impression: IMPRESSION, restored: value, onRestore })
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(element(restored))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    onRestore,
    update: (value: boolean) => act(() => rendered.update(element(value))),
    texts: () =>
      rendered.root
        .findAllByType('Text' as never)
        .map((node) => node.props.children as string),
  }
}

describe('[SetAsideLine]', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('Given a set-aside impression, should be a quiet line with its own Bring it back and no plate', () => {
    const { rendered, texts } = mount(false)
    const action = rendered.root.findByType('QuietAction' as never)

    expect(texts()).toEqual(['Your days seem lighter.'])
    expect(action.props).toMatchObject({
      scale: 'chrome',
      tone: 'tertiary',
      label: 'awareness.action.restore',
      accessibilityHint: 'awareness.action.restore.a11y',
    })
    const style = rendered.root.findAllByType('Text' as never)[0]?.props.style
    expect((Array.isArray(style) ? style[0] : style).fontFamily).toBe(typography.voiceSmall.fontFamily)
  })

  it('Given Bring it back is pressed, should hand up the key', () => {
    const { rendered, onRestore } = mount(false)

    rendered.root.findByType('QuietAction' as never).props.onPress()

    expect(onRestore).toHaveBeenCalledWith(IMPRESSION.key)
  })

  it('Given the restore is under way, should say It is back in place of the line and the action', () => {
    const { rendered, texts } = mount(true)

    expect(texts()).toEqual(['awareness.ack.restored'])
    const style = rendered.root.findAllByType('Text' as never)[0]?.props.style
    expect((Array.isArray(style) ? style[0] : style).fontFamily).toBe(typography.body.fontFamily)
    expect(rendered.root.findAllByType('QuietAction' as never)).toHaveLength(0)
  })
})
