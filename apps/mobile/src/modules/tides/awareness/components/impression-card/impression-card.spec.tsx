import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const press = vi.hoisted(() => ({ handleOpen: vi.fn(), handlePressIn: vi.fn(), handlePressOut: vi.fn() }))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    Pressable: primitive('Pressable'),
    View: primitive('View'),
    Text: primitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: ReactNode }).children),
  },
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('../../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../echoes/ledger-plate', () => ({
  AlmanacPlate: (props: { variant?: string; children?: ReactNode }) =>
    createElement('AlmanacPlate', { variant: props.variant }, props.children),
}))
vi.mock('../../../echoes/contact-card/hooks/use-contact-card-press', () => ({
  useContactCardPress: () => ({
    open: false,
    washStyle: {},
    handleOpen: press.handleOpen,
    handleClose: () => {},
    handlePressIn: press.handlePressIn,
    handlePressOut: press.handlePressOut,
  }),
}))
vi.mock('../../lib/render-impression', () => ({
  renderImpression: () => ({
    parts: [{ text: 'Lately, you reach for ', isMoodWord: false }, { text: 'restless', isMoodWord: true }],
    sentence: 'Lately, you reach for restless',
    evidence: '',
  }),
}))

import { sizes, spacing, typography } from '@tides/styleguide'
import { ImpressionCard } from './impression-card'

const flatten = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return style.reduce<Record<string, unknown>>((merged, entry) => ({ ...merged, ...flatten(entry) }), {})
  }
  if (style === null || typeof style !== 'object') return {}
  return style as Record<string, unknown>
}

const IMPRESSION = (state: Models.AwarenessImpressionState): Models.AwarenessImpression => ({
  key: 'word',
  sentence: { template: 'word-shift.more', wordSlot: 3 },
  evidence: { count: 9, since: '2026-10-04' },
  state,
  group: 'shifting',
})

const render = (
  state: Models.AwarenessImpressionState,
  variant: 'echoes' | 'page',
  onOpen: (impression: Models.AwarenessImpression) => void = () => {},
) => {
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(
      createElement(ImpressionCard, { impression: IMPRESSION(state), variant, onOpen }),
    )
  })
  return tree as unknown as TestRenderer.ReactTestRenderer
}

const texts = (tree: TestRenderer.ReactTestRenderer) =>
  tree.root.findAllByType('Text' as never).filter((node) => typeof node.props.children === 'string')

describe('[ImpressionCard] on Echoes', () => {
  beforeEach(() => vi.clearAllMocks())

  it('Given an unanswered impression, should be a raised plate button with the eyebrow and the sentence in pencil', () => {
    const tree = render('unverified', 'echoes')
    const button = tree.root.findByType('Pressable' as never)

    expect(tree.root.findByType('AlmanacPlate' as never).props.variant).toBe('raised')
    expect(button.props.accessibilityRole).toBe('button')
    expect(button.props.accessibilityLabel).toBe('awareness.echoes.eyebrow. Lately, you reach for restless')
    expect(button.props.accessibilityHint).toBe('awareness.echoes.a11y')
    expect(texts(tree)[0]?.props.children).toBe('awareness.echoes.eyebrow')
    expect(flatten(tree.root.findAllByType('Text' as never)[1]?.props.style).fontFamily).toBe(
      typography.reading.fontFamily,
    )
  })

  it('Given the tap, should press, buzz once and hand the impression up', () => {
    const onOpen = vi.fn()
    const tree = render('unverified', 'echoes', onOpen)
    const button = tree.root.findByType('Pressable' as never)

    button.props.onPressIn()
    button.props.onPress()
    button.props.onPressOut()

    expect(press.handlePressIn).toHaveBeenCalledTimes(1)
    expect(press.handleOpen).toHaveBeenCalledTimes(1)
    expect(press.handlePressOut).toHaveBeenCalledTimes(1)
    expect(onOpen).toHaveBeenCalledWith(IMPRESSION('unverified'))
  })

  it('Given a confirmed impression, should be inked and inert with the confirmed state in its label only', () => {
    const tree = render('confirmed', 'echoes')

    expect(tree.root.findAllByType('Pressable' as never)).toHaveLength(0)
    const label = tree.root.findAllByType('View' as never).find((node) => node.props.accessible)
    expect(label?.props.accessibilityLabel).toBe(
      'awareness.echoes.eyebrow. Lately, you reach for restless. awareness.state.confirmed',
    )
    expect(texts(tree).some((node) => node.props.children === 'awareness.state.confirmed')).toBe(false)
    expect(flatten(tree.root.findAllByType('Text' as never)[1]?.props.style).fontFamily).toBe(
      typography.reading.fontFamily,
    )
  })
})

describe('[ImpressionCard] on the page', () => {
  it('Given an unanswered impression, should carry no eyebrow and read the sentence alone', () => {
    const tree = render('unverified', 'page')

    expect(texts(tree).some((node) => node.props.children === 'awareness.echoes.eyebrow')).toBe(false)
    expect(tree.root.findByType('Pressable' as never).props.accessibilityLabel).toBe(
      'Lately, you reach for restless',
    )
  })

  it('Given a confirmed impression, should stay a button, show its state line and hint at changing the answer', () => {
    const tree = render('confirmed', 'page')
    const button = tree.root.findByType('Pressable' as never)
    const stateLine = texts(tree).find((node) => node.props.children === 'awareness.state.confirmed')

    expect(button.props.accessibilityHint).toBe('awareness.review.change.a11y')
    expect(button.props.accessibilityLabel).toBe('Lately, you reach for restless. awareness.state.confirmed')
    expect(flatten(stateLine?.props.style).marginTop).toBe(spacing[2])
    expect(flatten(stateLine?.props.style).fontFamily).toBe(typography.label.fontFamily)
    expect(stateLine?.props.maxFontSizeMultiplier).toBe(sizes.button.labelFontScaleCeiling)
  })

  it('Given an unanswered impression, should show no state line', () => {
    expect(texts(render('unverified', 'page')).some((node) => node.props.children === 'awareness.state.confirmed')).toBe(false)
  })

  it('Given the mood word, should set it in italic in both registers', () => {
    const pencil = render('unverified', 'page')
    const ink = render('confirmed', 'page')
    const moodOf = (tree: TestRenderer.ReactTestRenderer) =>
      tree.root.findAllByType('Text' as never).find((node) => node.props.children === 'restless')

    expect(flatten(moodOf(pencil)?.props.style).fontFamily).toBe(typography.voice.fontFamily)
    expect(flatten(moodOf(ink)?.props.style).fontFamily).toBe(typography.voice.fontFamily)
  })
})
