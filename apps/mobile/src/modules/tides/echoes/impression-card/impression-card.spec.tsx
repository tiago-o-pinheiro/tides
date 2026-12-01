import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { spacing } from '@tides/styleguide'

const env = vi.hoisted(() => ({ reduceMotion: false }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => {
  const chain = (): Record<string, unknown> => {
    const node: Record<string, unknown> = { marker: 'fade-out' }
    node.duration = () => node
    node.easing = () => node
    return node
  }
  return {
    default: {
      View: (props: Record<string, unknown>) =>
        createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
    },
    FadeOut: chain(),
    Easing: { bezier: () => (progress: number) => progress },
  }
})
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({
  useReduceMotion: () => env.reduceMotion,
}))
vi.mock('../eco-rubric', () => ({
  EcoRubric: (props: Record<string, unknown>) => createElement('EcoRubric', props),
}))
vi.mock('../../awareness/components', () => ({
  ImpressionCard: (props: Record<string, unknown>) => createElement('ImpressionCard', props),
  ImpressionPopup: (props: Record<string, unknown>) => createElement('ImpressionPopup', props),
}))

import { EchoesImpressionCard } from './impression-card'

const IMPRESSION = (state: Models.AwarenessImpressionState = 'unverified'): Models.AwarenessImpression => ({
  key: 'shift:mood.weight:higher',
  sentence: { template: 'shift.heavier' },
  evidence: { count: 9, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const VIEW = (
  impressions: Models.AwarenessImpression[],
  echoes: Models.AwarenessView['echoes'],
): Models.AwarenessView => ({ impressions, setAside: [], echoes, enabled: true, consent: 'granted', offerable: true })

const flatten = (style: unknown): Record<string, unknown> =>
  style !== null && typeof style === 'object' ? (style as Record<string, unknown>) : {}

const entering = { marker: 'entering' } as never

const mount = (view: Models.AwarenessView | null, hasFinding: boolean) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  const element = (next: Models.AwarenessView | null) =>
    createElement(EchoesImpressionCard, { view: next, hasFinding, entering })
  act(() => {
    tree = TestRenderer.create(element(view))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    rendered,
    update: (next: Models.AwarenessView | null) => act(() => rendered.update(element(next))),
    cards: () => rendered.root.findAllByType('ImpressionCard' as never),
    popups: () => rendered.root.findAllByType('ImpressionPopup' as never),
  }
}

describe('[EchoesImpressionCard]', () => {
  beforeEach(() => {
    env.reduceMotion = false
  })

  it('Given the pick is among the impressions, should draw its card as the Echoes variant', () => {
    const { cards } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), true)

    expect(cards()).toHaveLength(1)
    expect(cards()[0]?.props.variant).toBe('echoes')
    expect(cards()[0]?.props.impression).toEqual(IMPRESSION())
  })

  it.each([
    ['no view', null],
    ['no pick', VIEW([IMPRESSION()], null)],
    ['a pick that is not among the impressions', VIEW([IMPRESSION()], { key: 'other' })],
  ])('Given %s, should draw nothing at all, not even the rubric', (_name, view) => {
    const { rendered, cards } = mount(view, false)

    expect(cards()).toHaveLength(0)
    expect(rendered.root.findAllByType('EcoRubric' as never)).toHaveLength(0)
  })

  it('Given a pattern above it, should sit sixteen points under that pattern with no rubric of its own', () => {
    const { rendered } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), true)
    const wrapper = rendered.root
      .findAllByType('View' as never)
      .find((node) => flatten(node.props.style).marginTop === spacing[4])

    expect(wrapper).toBeDefined()
    expect(rendered.root.findAllByType('EcoRubric' as never)).toHaveLength(0)
  })

  it('Given no pattern above it, should stand alone under the patterns rubric, twelve points below it', () => {
    const { rendered } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), false)

    expect(rendered.root.findByType('EcoRubric' as never).props.labelKey).toBe('notice.patterns.rubric')
    expect(
      rendered.root
        .findAllByType('View' as never)
        .some((node) => flatten(node.props.style).marginTop === spacing[3]),
    ).toBe(true)
  })

  it('Given the card is tapped, should open the popup for that impression and not before', () => {
    const { cards, popups } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), true)
    expect(popups()).toHaveLength(0)

    act(() => cards()[0]?.props.onOpen(IMPRESSION()))

    expect(popups()).toHaveLength(1)
    expect(popups()[0]?.props).toMatchObject({ variant: 'echoes', visible: true, impression: IMPRESSION() })
  })

  it('Given Not really inside the popup, should keep the card until the popup closes and only then fold it', () => {
    const live = VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' })
    const { cards, popups, update } = mount(live, true)
    act(() => cards()[0]?.props.onOpen(IMPRESSION()))

    update({ impressions: [], setAside: [IMPRESSION('set-aside')], echoes: live.echoes, enabled: true, consent: 'granted', offerable: true })
    expect(cards()).toHaveLength(1)

    act(() => popups()[0]?.props.onClose())
    expect(cards()).toHaveLength(0)
  })

  it('Given Sounds like me inside the popup, should hold the card pencilled until close, then ink it', () => {
    const live = VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' })
    const { cards, popups, update } = mount(live, true)
    act(() => cards()[0]?.props.onOpen(IMPRESSION()))

    update(VIEW([IMPRESSION('confirmed')], live.echoes))
    expect(cards()[0]?.props.impression.state).toBe('unverified')

    act(() => popups()[0]?.props.onClose())
    expect(cards()[0]?.props.impression.state).toBe('confirmed')
  })

  it('Given the card leaves, should fade out unless motion is reduced', () => {
    const { rendered } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), true)
    const animated = () => rendered.root.findAllByType('AnimatedView' as never)[0]

    expect(animated()?.props.exiting).toBeDefined()
    expect(animated()?.props.entering).toBe(entering)
  })

  it('Given reduced motion, should leave without a fade', () => {
    env.reduceMotion = true
    const { rendered } = mount(VIEW([IMPRESSION()], { key: 'shift:mood.weight:higher' }), true)

    expect(rendered.root.findAllByType('AnimatedView' as never)[0]?.props.exiting).toBeUndefined()
  })
})
