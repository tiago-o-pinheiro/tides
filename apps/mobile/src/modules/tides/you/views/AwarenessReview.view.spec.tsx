import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { colors, layout, sizes, spacing, typography } from '@tides/styleguide'
import { type ClaimOutcome } from '../../awareness/lib/claim-queue'

const mocks = vi.hoisted(() => ({
  view: null as Models.AwarenessView | null,
  claim: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: ReactNode }).children)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: (styles: unknown) => styles },
  }
})
vi.mock('react-native-reanimated', () => ({
  useSharedValue: (value: number) => ({ value }),
  Easing: { bezier: () => (progress: number) => progress },
}))
vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))
vi.mock('../../../../common/components', () => ({
  AtmosphereBackground: (props: { children?: ReactNode }) => props.children ?? null,
}))
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('@tides/ui', () => ({
  IconButton: (props: Record<string, unknown>) => createElement('IconButton', props),
  ScrollEdgeMask: (props: { children?: ReactNode }) => createElement('ScrollEdgeMask', props, props.children),
}))
vi.mock('../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../awareness/hooks/use-awareness-view', () => ({
  useAwarenessView: () => ({ view: mocks.view, localDay: '2026-10-18' }),
}))
vi.mock('../../awareness/hooks/use-awareness-claim', () => ({
  useAwarenessClaim: () => mocks.claim,
}))
vi.mock('../../awareness/components', () => ({
  ImpressionPopup: (props: Record<string, unknown>) => createElement('ImpressionPopup', props),
}))
vi.mock('../components/awareness-review-hero', () => ({
  AwarenessReviewHero: () => createElement('AwarenessReviewHero'),
}))
vi.mock('../components/awareness-review-cards', () => ({
  AwarenessReviewCards: (props: Record<string, unknown>) =>
    createElement('AwarenessReviewCards', props),
}))
vi.mock('../components/awareness-set-aside', () => ({
  AwarenessSetAside: (props: Record<string, unknown>) => createElement('AwarenessSetAside', props),
}))

import { AwarenessReviewView } from './AwarenessReview.view'

const impression = (
  key: string,
  state: Models.AwarenessImpressionState = 'unverified',
  group: Models.AwarenessImpressionGroup = 'shifting',
): Models.AwarenessImpression => ({
  key,
  sentence: { template: 'shift.heavier' },
  evidence: { count: 4, since: '2026-10-04' },
  state,
  group,
})

const viewOf = (
  impressions: Models.AwarenessImpression[],
  setAside: Models.AwarenessImpression[] = [],
): Models.AwarenessView => ({ impressions, setAside, echoes: null, enabled: true, consent: 'granted', offerable: true })

const mount = () => {
  const onBack = vi.fn()
  let tree: TestRenderer.ReactTestRenderer | null = null
  act(() => {
    tree = TestRenderer.create(createElement(AwarenessReviewView, { onBack }))
  })
  const rendered = tree as unknown as TestRenderer.ReactTestRenderer
  return {
    onBack,
    rendered,
    texts: () =>
      rendered.root
        .findAllByType('Text' as never)
        .map((node) => node.props.children)
        .filter((child): child is string => typeof child === 'string'),
    cards: () => rendered.root.findAllByType('AwarenessReviewCards' as never),
    setAside: () => rendered.root.findAllByType('AwarenessSetAside' as never),
    popup: () => rendered.root.findAllByType('ImpressionPopup' as never),
    refresh: () => act(() => rendered.update(createElement(AwarenessReviewView, { onBack }))),
  }
}

describe('[AwarenessReviewView]', () => {
  beforeEach(() => {
    mocks.view = null
    mocks.claim.mockReset()
    mocks.claim.mockImplementation(() => new Promise<ClaimOutcome>(() => {}))
  })

  it('Given nothing has settled, should read the title, the hero and the empty line, with no intro and no cards', () => {
    mocks.view = viewOf([])

    const { texts, cards, rendered } = mount()

    expect(texts()).toEqual(['awareness.review.title', 'awareness.review.empty'])
    expect(rendered.root.findAllByType('AwarenessReviewHero' as never)).toHaveLength(1)
    expect(cards()).toHaveLength(0)
  })

  it('Given the view has not loaded, should read the empty page rather than a blank one', () => {
    expect(mount().texts()).toEqual(['awareness.review.title', 'awareness.review.empty'])
  })

  it('Given the title, should be the page heading', () => {
    mocks.view = viewOf([])

    const title = mount().rendered.root.findAllByType('Text' as never)[0]

    expect(title?.props.accessibilityRole).toBe('header')
  })

  it('Given impressions, should read the intro under the hero instead of the empty line and group the cards', () => {
    mocks.view = viewOf([impression('a'), impression('h', 'unverified', 'holding')])

    const { texts, cards } = mount()

    expect(texts()).toEqual(['awareness.review.title', 'awareness.review.intro'])
    expect(cards()[0]?.props.groups.shifting.map((item: Models.AwarenessImpression) => item.key)).toEqual(['a'])
    expect(cards()[0]?.props.groups.holding.map((item: Models.AwarenessImpression) => item.key)).toEqual(['h'])
  })

  it('Given impressions, should set the intro in the page voice, brighter than the cards, across the full width', () => {
    mocks.view = viewOf([impression('a')])

    const intro = mount().rendered.root
      .findAllByType('Text' as never)
      .find((node) => node.props.children === 'awareness.review.intro')
    const style = Object.assign({}, ...[intro?.props.style].flat()) as Record<string, unknown>

    expect(style.fontFamily).toBe(typography.reading.fontFamily)
    expect(style.fontSize).toBe(typography.reading.fontSize)
    expect(style.lineHeight).toBe(typography.reading.lineHeight)
    expect(style.color).toBe(colors.text.measure)
    expect(style.marginTop).toBe(spacing[6])
    expect(style.maxWidth).toBeUndefined()
    expect(style.marginHorizontal).toBe(layout.screenGutter)
    expect(intro?.props.maxFontSizeMultiplier).toBe(sizes.you.essay.proseScaleCeiling)
    expect(intro?.props.textBreakStrategy).toBeUndefined()
    expect(intro?.props.lineBreakStrategyIOS).toBeUndefined()
  })

  it('Given nothing is set aside, should draw no disclosure', () => {
    mocks.view = viewOf([impression('a')])

    expect(mount().setAside()).toHaveLength(0)
  })

  it('Given something is set aside while nothing is live, should still draw the disclosure under the empty line', () => {
    mocks.view = viewOf([], [impression('s', 'set-aside')])

    const { texts, setAside } = mount()

    expect(texts()).toEqual(['awareness.review.title', 'awareness.review.empty'])
    expect(setAside()).toHaveLength(1)
  })

  it('Given a card is tapped, should open the shared popup as the page variant for that impression', () => {
    mocks.view = viewOf([impression('a')])
    const { cards, popup } = mount()
    expect(popup()).toHaveLength(0)

    act(() => cards()[0]?.props.onOpen(impression('a')))

    expect(popup()[0]?.props).toMatchObject({
      variant: 'page',
      visible: true,
      impression: impression('a'),
    })
  })

  it('Given Not really inside the popup, should keep the card in its place until the popup closes', () => {
    mocks.view = viewOf([impression('a'), impression('b')])
    const { cards, popup, refresh } = mount()
    act(() => cards()[0]?.props.onOpen(impression('a')))

    mocks.view = viewOf([impression('b')], [impression('a', 'set-aside')])
    refresh()
    expect(cards()[0]?.props.groups.shifting).toHaveLength(2)

    act(() => popup()[0]?.props.onClose())
    expect(cards()[0]?.props.groups.shifting.map((item: Models.AwarenessImpression) => item.key)).toEqual(['b'])
  })

  it('Given Bring it back, should send undo at once and mark the line as restoring', () => {
    mocks.view = viewOf([], [impression('s', 'set-aside')])
    const { setAside } = mount()

    act(() => setAside()[0]?.props.onRestore('s'))

    expect(mocks.claim).toHaveBeenCalledWith('s', 'undo')
    expect(setAside()[0]?.props.restoringKeys).toEqual(['s'])
  })

  it('Given the restore fails, should put the line back as it was with nothing said', async () => {
    mocks.claim.mockResolvedValue({ kind: 'failed' })
    mocks.view = viewOf([], [impression('s', 'set-aside')])
    const { setAside } = mount()

    await act(async () => setAside()[0]?.props.onRestore('s'))

    expect(setAside()[0]?.props.restoringKeys).toEqual([])
  })

  it('Given a restore in flight, should keep the list as it was, then bring the card back the moment the claim resolves', async () => {
    let settle: (outcome: ClaimOutcome) => void = () => {}
    mocks.claim.mockImplementation(() => new Promise<ClaimOutcome>((resolve) => { settle = resolve }))
    mocks.view = viewOf([impression('a')], [impression('s', 'set-aside')])
    const { setAside, cards, refresh } = mount()
    act(() => setAside()[0]?.props.onRestore('s'))

    mocks.view = viewOf([impression('a'), impression('s')], [])
    refresh()
    expect(setAside()[0]?.props.items).toHaveLength(1)
    expect(cards()[0]?.props.groups.shifting).toHaveLength(1)

    await act(async () => settle({ kind: 'applied' } as ClaimOutcome))
    expect(setAside()).toHaveLength(0)
    expect(cards()[0]?.props.groups.shifting).toHaveLength(2)
  })

  it('Given a restore, should release the page without waiting on any timer', async () => {
    vi.useFakeTimers()
    mocks.claim.mockResolvedValue({ kind: 'applied' })
    mocks.view = viewOf([], [impression('s', 'set-aside')])
    const { setAside } = mount()

    await act(async () => setAside()[0]?.props.onRestore('s'))

    expect(vi.getTimerCount()).toBe(0)
    expect(setAside()[0]?.props.restoringKeys).toEqual([])
    vi.useRealTimers()
  })

  it('Given the way back, should hand the chrome button the close', () => {
    mocks.view = viewOf([])
    const { rendered, onBack } = mount()

    rendered.root.findByType('IconButton' as never).props.onPress()

    expect(onBack).toHaveBeenCalledTimes(1)
  })

  it('Given the page scrolls, should float the disc over the content and start the cards below it', () => {
    mocks.view = viewOf([])
    const { rendered } = mount()

    const floating = rendered.root.findAll((node) => Object.assign({}, ...[node.props.style].flat().filter(Boolean)).position === 'absolute')
    const chromeStyle = Object.assign({}, ...[floating[0]?.props.style].flat())
    const scroll = rendered.root.findByType('ScrollView' as never)

    expect(chromeStyle.position).toBe('absolute')
    expect(rendered.root.findByType('IconButton' as never).props.floating).toBe(true)
    expect(scroll.props.contentContainerStyle.paddingTop).toBe(0 + sizes.composer.topBar + spacing[5])
  })

  it('Given any scheme, should mask the top edge from just under the clock', () => {
    mocks.view = viewOf([])
    const { rendered } = mount()

    expect(rendered.root.findByType('ScrollEdgeMask' as never).props).toMatchObject({ everyScheme: true })
  })
})
