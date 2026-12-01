import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type ClaimOutcome } from '../../../awareness/lib/claim-queue'

const env = vi.hoisted(() => ({ claim: vi.fn() }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Text: primitive('Text'),
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
    AccessibilityInfo: {
      announceForAccessibility: () => {},
      isScreenReaderEnabled: () => Promise.resolve(true),
      setAccessibilityFocus: () => {},
    },
    findNodeHandle: () => null,
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('@tides/ui', () => ({
  Plate: (props: Record<string, unknown>) => createElement('Plate', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../components/tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))
vi.mock('../../../awareness/components/impression-sentence', () => ({
  ImpressionSentence: (props: { parts: readonly { text: string }[]; register: string }) =>
    createElement('Text', { register: props.register }, props.parts.map((part) => part.text).join('')),
}))
vi.mock('../../../awareness/components/impression-foot', () => ({
  ImpressionFoot: (props: Record<string, unknown>) => createElement('ImpressionFoot', props),
}))
vi.mock('../../../awareness/hooks/use-awareness-claim', () => ({
  useAwarenessClaim: () => env.claim,
}))
vi.mock('../../../awareness/lib/render-impression', () => ({
  renderImpression: (impression: Models.AwarenessImpression) => ({
    parts: [{ text: `sentence ${impression.key}`, isMoodWord: false }],
    sentence: `sentence ${impression.key}`,
    evidence: 'A partir de lo que registraste desde octubre.',
  }),
}))

import { NoticedCard } from './noticed-card'

const impression = (
  key: string,
  state: Models.AwarenessImpressionState,
): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const viewOf = (
  impressions: readonly Models.AwarenessImpression[],
  setAside: readonly Models.AwarenessImpression[] = [],
): Models.AwarenessView => ({
  impressions: [...impressions],
  setAside: [...setAside],
  echoes: { key: 'after' },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

type FootProps = {
  row: string
  evidence: string
  moon: unknown
  handlers: { answer: (verdict: 'confirm' | 'reject') => void; undo: () => void }
}

const mount = (view: Models.AwarenessView, onOpenAwareness = () => {}) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(NoticedCard, { view, onOpenAwareness }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    update: (next: Models.AwarenessView) =>
      act(() => rendered.update(createElement(NoticedCard, { view: next, onOpenAwareness }))),
    foot: () => rendered.root.findByType('ImpressionFoot' as never).props as FootProps,
    texts: () =>
      rendered.root
        .findAllByType('Text' as never)
        .map((node) => String(node.props.children)),
    all: () => rendered.root.findAllByType('QuietAction' as never),
    empty: () => rendered.root.findAllByType('ImpressionFoot' as never).length === 0,
  }
}

describe('[NoticedCard]', () => {
  beforeEach(() => {
    env.claim.mockReset()
    env.claim.mockImplementation(() => new Promise<ClaimOutcome>(() => {}))
  })

  it('Given an unverified and a confirmed impression, should show the unverified one with the evidence and no moon', () => {
    const { texts, foot } = mount(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]))

    expect(texts()).toContain('sentence b')
    expect(texts()).not.toContain('awareness.state.confirmed')
    expect(foot().row).toBe('choices')
    expect(foot().moon).toBeNull()
    expect(foot().evidence).toBe('A partir de lo que registraste desde octubre.')
  })

  it('Given only a confirmed impression, should show it with the chip and the all link', () => {
    const { texts, all } = mount(viewOf([impression('a', 'confirmed')]))

    expect(texts()).toContain('awareness.state.confirmed')
    expect(all()).toHaveLength(1)
  })

  it('Given the sentence, should render it through the ink register and the foot from the start', () => {
    const { rendered } = mount(viewOf([impression('a', 'unverified')]))

    expect(rendered.root.findByType('ImpressionFoot' as never).props.align).toBe('start')
    expect(
      rendered.root.findAllByType('Text' as never).some((node) => node.props.register === 'ink'),
    ).toBe(true)
  })

  it('Given no impressions but set-aside ones, should keep the review link', () => {
    const { all, texts } = mount(viewOf([], [impression('s', 'set-aside')]))

    expect(texts()).toContain('awareness.review.empty')
    expect(all()).toHaveLength(1)
  })

  it('Given one unverified impression and set-aside ones, should offer the review link', () => {
    const { all } = mount(viewOf([impression('a', 'unverified')], [impression('s', 'set-aside')]))

    expect(all()).toHaveLength(1)
  })

  it('Given a confirmed impression undone elsewhere, should show it unanswered again and not stay busy', () => {
    const { foot, texts, update } = mount(
      viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]),
    )
    update(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]))
    update(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]))

    expect(foot().row).toBe('choices')
    expect(texts()).not.toContain('awareness.state.confirmed')
  })

  it('Given one unverified impression, should not offer the all link', () => {
    const { all } = mount(viewOf([impression('a', 'unverified')]))

    expect(all()).toHaveLength(0)
  })

  it('Given no impressions, should show the empty line and no foot', () => {
    const { texts, empty } = mount(viewOf([]))

    expect(texts()).toContain('awareness.review.empty')
    expect(empty()).toBe(true)
  })

  it('Given Me reconozco, should send the claim and hold the same impression when the view refetches', () => {
    const first = viewOf([impression('a', 'unverified'), impression('b', 'unverified')])
    const { texts, foot, update } = mount(first)

    act(() => foot().handlers.answer('confirm'))
    update(viewOf([impression('a', 'confirmed'), impression('b', 'unverified')]))

    expect(env.claim).toHaveBeenCalledWith('a', 'confirm')
    expect(texts()).toContain('sentence a')
    expect(foot().row).toBe('ack-confirmed')
  })

  it('Given No del todo and the view setting it aside, should keep the impression and its ack on screen', () => {
    const { texts, foot, update } = mount(
      viewOf([impression('a', 'unverified'), impression('b', 'unverified')]),
    )

    act(() => foot().handlers.answer('reject'))
    update(viewOf([impression('b', 'unverified')], [impression('a', 'set-aside')]))

    expect(texts()).toContain('sentence a')
    expect(foot().row).toBe('ack-rejected')
  })

  it('Given an answer then undo, should restore the earlier answer on the same impression', () => {
    const { texts, foot } = mount(viewOf([impression('a', 'unverified'), impression('b', 'unverified')]))

    act(() => foot().handlers.answer('confirm'))
    act(() => foot().handlers.undo())

    expect(env.claim).toHaveBeenLastCalledWith('a', 'undo')
    expect(foot().row).toBe('choices')
    expect(texts()).toContain('sentence a')
  })

  it('Given a failed claim, should restore the unanswered state', async () => {
    env.claim.mockImplementation(() => Promise.resolve<ClaimOutcome>({ kind: 'failed' }))
    const { foot } = mount(viewOf([impression('a', 'unverified')]))

    await act(async () => foot().handlers.answer('confirm'))

    expect(foot().row).toBe('choices')
  })
})
