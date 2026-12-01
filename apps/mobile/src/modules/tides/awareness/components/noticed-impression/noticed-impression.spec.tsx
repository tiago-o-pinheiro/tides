import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type ClaimOutcome } from '../../lib/claim-queue'

const env = vi.hoisted(() => ({ claim: vi.fn(), busy: vi.fn() }))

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
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../components/tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))
vi.mock('../impression-sentence', () => ({
  ImpressionSentence: (props: { register: string }) => createElement('ImpressionSentence', props),
}))
vi.mock('../impression-foot', () => ({
  ImpressionFoot: (props: Record<string, unknown>) => createElement('ImpressionFoot', props),
}))
vi.mock('../../hooks/use-awareness-claim', () => ({ useAwarenessClaim: () => env.claim }))
vi.mock('../../lib/render-impression', () => ({
  renderImpression: (impression: Models.AwarenessImpression) => ({
    parts: [{ text: `sentence ${impression.key}`, isMoodWord: false }],
    sentence: `sentence ${impression.key}`,
    evidence: 'From what you have logged since October.',
  }),
}))

import { NoticedImpression } from './noticed-impression'

const impression = (state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key: 'a',
  sentence: { template: 'shift.heavier' },
  evidence: { count: 3, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const viewOf = (state: Models.AwarenessImpressionState): Models.AwarenessView => ({
  impressions: state === 'set-aside' ? [] : [impression(state)],
  setAside: state === 'set-aside' ? [impression(state)] : [],
  echoes: { key: 'a' },
  enabled: true,
  consent: 'granted',
  offerable: true,
})

type FootProps = {
  row: string
  look: string
  evidence: string
  handlers: { answer: (verdict: 'confirm' | 'reject') => void; undo: () => void; takeBack: () => void }
}

const mount = (state: Models.AwarenessImpressionState, extra: Record<string, unknown> = {}) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(NoticedImpression, { impression: impression(state), view: viewOf(state), onBusyChange: env.busy, ...extra }),
    )
  })
  return {
    tree,
    foot: () => tree.root.findByType('ImpressionFoot' as never).props as FootProps,
    sentence: () => tree.root.findByType('ImpressionSentence' as never).props as { register: string },
  }
}

describe('[NoticedImpression]', () => {
  beforeEach(() => {
    env.claim.mockReset().mockImplementation(() => new Promise<ClaimOutcome>(() => {}))
    env.busy.mockReset()
  })

  it('Given an unanswered impression, should offer the two answers as buttons with the evidence it rests on', () => {
    const { foot } = mount('unverified')

    expect(foot()).toMatchObject({ row: 'choices', look: 'buttons', evidence: 'From what you have logged since October.' })
  })

  it('Given the unanswered register, should set the sentence in it until it is confirmed', () => {
    expect(mount('unverified', { unansweredRegister: 'pencil' }).sentence().register).toBe('pencil')
    expect(mount('unverified').sentence().register).toBe('ink')
    expect(mount('confirmed', { unansweredRegister: 'pencil' }).sentence().register).toBe('ink')
  })

  it('Given the answer, should claim it, show the ack with Undo and tell the parent it is busy', () => {
    const { foot } = mount('unverified')

    act(() => foot().handlers.answer('confirm'))

    expect(env.claim).toHaveBeenCalledWith('a', 'confirm')
    expect(foot().row).toBe('ack-confirmed')
    expect(env.busy).toHaveBeenLastCalledWith(true)
  })

  it('Given Undo inside the ack, should restore the unanswered row', () => {
    const { foot } = mount('unverified')
    act(() => foot().handlers.answer('confirm'))

    act(() => foot().handlers.undo())

    expect(env.claim).toHaveBeenLastCalledWith('a', 'undo')
    expect(foot().row).toBe('choices')
  })

  it('Given a confirmed impression, should stay answerable and let the person take the answer back', () => {
    const { foot } = mount('confirmed')
    expect(foot().row).toBe('answered-confirmed')

    act(() => foot().handlers.takeBack())

    expect(env.claim).toHaveBeenCalledWith('a', 'undo')
  })

  it('Given a confirmed impression and then a change of mind, should be able to reject it', () => {
    const { foot } = mount('confirmed')

    act(() => foot().handlers.answer('reject'))

    expect(env.claim).toHaveBeenCalledWith('a', 'reject')
  })

  it('Given an eyebrow, should sign the card and chip it when confirmed, and given none, should draw neither', () => {
    expect(mount('confirmed', { eyebrow: 'Noticed' }).tree.root.findByType('TidesSignature' as never).props.label).toBe('Noticed')
    expect(mount('confirmed').tree.root.findAllByType('TidesSignature' as never)).toHaveLength(0)
    expect(mount('unverified', { eyebrow: 'Noticed' }).tree.root.findAllByType('Text' as never)).toHaveLength(0)
  })

  it('Given a failed claim, should return to the unanswered row', async () => {
    env.claim.mockImplementation(() => Promise.resolve<ClaimOutcome>({ kind: 'failed' }))
    const { foot } = mount('unverified')

    await act(async () => foot().handlers.answer('confirm'))

    expect(foot().row).toBe('choices')
  })
})
