import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type ClaimOutcome } from '../../lib/claim-queue'

const env = vi.hoisted(() => ({
  claim: vi.fn(),
  tonightMoon: { phase: 'firstQuarter', illumination: 0.52, age: 7.6, waxing: true } as unknown,
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    AccessibilityInfo: {
      announceForAccessibility: () => {},
      isScreenReaderEnabled: () => Promise.resolve(false),
      setAccessibilityFocus: () => {},
    },
    findNodeHandle: () => null,
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../../common/components/popup-scaffold', () => ({
  PopupSheet: (props: Record<string, unknown>) => createElement('PopupSheet', props),
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../components/tide-line-mark', () => ({
  TideLineMark: (props: Record<string, unknown>) => createElement('TideLineMark', props),
}))
vi.mock('../impression-foot', () => ({
  ImpressionFoot: (props: Record<string, unknown>) => createElement('ImpressionFoot', props),
}))
vi.mock('../../hooks/use-awareness-claim', () => ({
  useAwarenessClaim: () => env.claim,
}))
vi.mock('./hooks/use-tonight-moon', () => ({
  useTonightMoon: () => env.tonightMoon,
}))
vi.mock('../../lib/render-impression', () => ({
  renderImpression: () => ({
    parts: [],
    sentence: 'These past weeks, your days seem to have grown heavier.',
    evidence: 'from 9 check-ins since 4 Oct',
  }),
}))

import { sizes } from '@tides/styleguide'
import { ImpressionPopup } from './impression-popup'

const IMPRESSION = (state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key: 'shift:mood.weight:higher',
  sentence: { template: 'shift.heavier' },
  evidence: { count: 9, since: '2026-10-04' },
  state,
  group: 'shifting',
})

type FootProps = {
  row: string
  evidence: string
  moon: unknown
  handlers: {
    answer: (verdict: 'confirm' | 'reject') => void
    undo: () => void
    takeBack: () => void
  }
}

const render = (state: Models.AwarenessImpressionState, variant: 'echoes' | 'page') => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ImpressionPopup, {
        impression: IMPRESSION(state),
        variant,
        visible: true,
        onClose: () => {},
      }),
    )
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    sheet: () => rendered.root.findByType('PopupSheet' as never).props,
    foot: () =>
      (rendered.root.findByType('PopupSheet' as never).props.foot as { props: FootProps }).props,
  }
}

describe('[ImpressionPopup]', () => {
  beforeEach(() => {
    env.claim.mockReset()
    env.claim.mockImplementation(() => new Promise<ClaimOutcome>(() => {}))
  })

  it('Given an unanswered impression, should crown the sheet with the mark, read the sentence in pencil and offer both answers', () => {
    const { sheet, foot } = render('unverified', 'echoes')

    expect(sheet().emblem.props.size).toBe(sizes.almanac.sheetEmblem)
    expect(sheet().title).toBe('')
    expect(sheet().body).toBe('These past weeks, your days seem to have grown heavier.')
    expect(sheet().bodyRegister).toBe('oracle')
    expect(sheet().closeA11yLabel).toBe('popup.action.close')
    expect(sheet().a11yLabel).toBe(
      'awareness.echoes.eyebrow. These past weeks, your days seem to have grown heavier.',
    )
    expect(foot().row).toBe('choices')
    expect(foot().evidence).toBe('from 9 check-ins since 4 Oct')
  })

  it('Given the impression sheet, should opt into fitting its content and lead the evidence with tonight’s moon', () => {
    const { sheet, foot } = render('unverified', 'page')

    expect(sheet().fit).toBe('content')
    expect(foot().moon).toBe(env.tonightMoon)
  })

  it('Given a confirmed impression opened on the page, should open inked with the answered row and say so in its label', () => {
    const { sheet, foot } = render('confirmed', 'page')

    expect(sheet().bodyRegister).toBe('ink')
    expect(sheet().a11yLabel).toMatch(/awareness\.state\.confirmed$/)
    expect(foot().row).toBe('answered-confirmed')
  })

  it('Given Sounds like me, should ink the sentence and hold the ack at once, then send the claim', () => {
    const { sheet, foot } = render('unverified', 'echoes')

    act(() => foot().handlers.answer('confirm'))

    expect(env.claim).toHaveBeenCalledWith('shift:mood.weight:higher', 'confirm')
    expect(sheet().bodyRegister).toBe('ink')
    expect(foot().row).toBe('ack-confirmed')
  })

  it('Given Not really, should keep the sentence in pencil inside the sheet', () => {
    const { sheet, foot } = render('unverified', 'echoes')

    act(() => foot().handlers.answer('reject'))

    expect(sheet().bodyRegister).toBe('oracle')
    expect(foot().row).toBe('ack-rejected')
  })

  it('Given Undo, should return the sentence to pencil and the choices to the foot', () => {
    const { sheet, foot } = render('unverified', 'echoes')

    act(() => foot().handlers.answer('confirm'))
    act(() => foot().handlers.undo())

    expect(sheet().bodyRegister).toBe('oracle')
    expect(foot().row).toBe('choices')
  })

  it('Given a confirmed card on the page and Not really, should crossfade the sentence back to pencil', () => {
    const { sheet, foot } = render('confirmed', 'page')

    act(() => foot().handlers.answer('reject'))

    expect(sheet().bodyRegister).toBe('oracle')
    expect(foot().row).toBe('ack-rejected')
  })

  it('Given the given answer is tapped on the page, should take it back to two pencil answers', () => {
    const { sheet, foot } = render('confirmed', 'page')

    act(() => foot().handlers.takeBack())

    expect(sheet().bodyRegister).toBe('oracle')
    expect(foot().row).toBe('choices')
    expect(env.claim).toHaveBeenCalledWith('shift:mood.weight:higher', 'undo')
  })

  it('Given the request fails after Not really, should roll back to the choices without a word', async () => {
    env.claim.mockResolvedValue({ kind: 'failed' })
    const { sheet, foot } = render('unverified', 'echoes')

    await act(async () => foot().handlers.answer('reject'))

    expect(sheet().bodyRegister).toBe('oracle')
    expect(foot().row).toBe('choices')
  })
  it('keeps the Ecos popup fixed, removes its decorative moon and accepts dated evidence without counts', () => {
    let tree!: TestRenderer.ReactTestRenderer
    act(() => { tree = TestRenderer.create(createElement(ImpressionPopup, {
      impression: IMPRESSION('unverified'), variant: 'echoes', visible: true, onClose: () => {}, evidenceLabel: 'Thu · 01 Oct',
    })) })
    const sheet = tree.root.findByType('PopupSheet' as never).props
    expect(sheet.fit).toBe('content')
    expect(sheet.foot.props.evidence).toBe('Thu · 01 Oct')
    expect(sheet.foot.props.moon).toBeNull()
  })

})
