import { describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return { View: primitive('View'), Text: primitive('Text'), StyleSheet: { create: (styles: unknown) => styles } }
})
vi.mock('react-native-reanimated', () => ({ Easing: { bezier: () => (progress: number) => progress } }))
vi.mock('@tides/ui', () => ({ BoxRule: () => createElement('BoxRule') }))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../awareness/components/noticed-impression', () => ({
  NoticedImpression: (props: Record<string, unknown>) => createElement('NoticedImpression', props),
}))
vi.mock('../noticed-sub', () => ({ NoticedSub: () => createElement('NoticedSub') }))

import { NoticedOn } from './noticed-on'

const impression = (key: string, state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const viewOf = (
  impressions: readonly Models.AwarenessImpression[],
  echoesKey: string | undefined,
): Models.AwarenessView => ({
  impressions: [...impressions],
  setAside: [],
  echoes: echoesKey === undefined ? null : { key: echoesKey },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

const mount = (view: Models.AwarenessView) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(NoticedOn, { view }))
  })
  return tree.root
}

describe('[NoticedOn]', () => {
  it('Given the daily pick unanswered, should show the sub line, the rule and only that impression in the pencil register', () => {
    const root = mount(viewOf([impression('a', 'unverified'), impression('pick', 'unverified')], 'pick'))
    const shown = root.findAllByType('NoticedImpression' as never)

    expect(shown).toHaveLength(1)
    expect(shown[0]!.props.impression.key).toBe('pick')
    expect(shown[0]!.props.unansweredRegister).toBe('pencil')
    expect(root.findAllByType('NoticedSub' as never)).toHaveLength(1)
    expect(root.findAllByType('BoxRule' as never)).toHaveLength(1)
  })

  it('Given the daily pick confirmed, should drop the sub line that has already said its piece', () => {
    const root = mount(viewOf([impression('pick', 'confirmed')], 'pick'))

    expect(root.findAllByType('NoticedSub' as never)).toHaveLength(0)
    expect(root.findAllByType('NoticedImpression' as never)).toHaveLength(1)
  })

  it('Given a stale key, should say nothing has settled and never show another impression', () => {
    const root = mount(viewOf([impression('a', 'unverified')], 'gone'))

    expect(root.findAllByType('NoticedImpression' as never)).toHaveLength(0)
    expect(root.findByType('Text' as never).props.children).toBe('awareness.review.empty')
  })

  it('Given no pick at all, should say nothing has settled with no count and no countdown', () => {
    const root = mount(viewOf([], undefined))

    expect(root.findAllByType('Text' as never).map((node) => node.props.children)).toEqual(['awareness.review.empty'])
  })

  it('Given a rejected pick, should fall to nothing yet rather than another impression', () => {
    const root = mount(viewOf([impression('pick', 'set-aside'), impression('b', 'unverified')], 'pick'))

    expect(root.findAllByType('NoticedImpression' as never)).toHaveLength(0)
  })
})
