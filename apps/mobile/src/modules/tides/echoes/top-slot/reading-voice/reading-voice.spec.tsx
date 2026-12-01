import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { describe, expect, it, vi } from 'vitest'
import { sizes } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({ linkStyle: { color: 'animated-link' }, impactAsync: vi.fn(() => Promise.resolve()), handleOpen: vi.fn() }))

vi.mock('react-native', () => ({
  Pressable: 'Pressable', Text: 'Text', View: 'View',
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  useWindowDimensions: () => ({ fontScale: 1 }),
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  default: {
    Text: (props: { children?: ReactNode }) => createElement('AnimatedText', props, props.children),
    View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children),
  },
}))
vi.mock('@tides/ui', () => ({
  Plate: 'Plate',
  OpenMark: 'OpenMark',
  usePressWash: () => ({ washStyle: { opacity: 0.5 }, handlePressIn: vi.fn(), handlePressOut: vi.fn() }),
}))
vi.mock('expo-haptics', () => ({ impactAsync: mocks.impactAsync, ImpactFeedbackStyle: { Light: 'light' } }))
vi.mock('../../../../../common/components/weekly-sky-art', () => ({ WeeklySkyArt: 'WeeklySkyArt' }))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown, scheme: string) => T) => (scheme: 'dark' | 'light') => build(palettes[scheme], scheme),
  }
})
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../../common/hooks/use-capped-line-height', () => ({ useCappedLineHeight: (lineHeight: number) => lineHeight }))
vi.mock('../reading-slot-frame', () => ({ ReadingSlotFrame: 'ReadingSlotFrame' }))
vi.mock('../weekly-reading/hooks/use-reading-open', () => ({ useReadingOpen: () => ({ open: false, handleOpen: mocks.handleOpen, handleClose: vi.fn() }) }))
vi.mock('../weekly-reading/reading-modal', () => ({ ReadingModal: 'ReadingModal' }))
vi.mock('./hooks/use-reading-link-press', () => ({
  useReadingLinkPress: () => ({ linkStyle: mocks.linkStyle, handlePressIn: vi.fn(), handlePressOut: vi.fn() }),
}))

import { ReadingVoice } from './reading-voice'

const props = {
  eyebrow: 'e', title: 'A week of doors', body: 'Opening paragraph that runs long.\n\nSecond paragraph.',
  weekRange: '5 – 11 Oct', weekStartIso: null, weekEndIso: null, constellationSign: 'aries' as never,
  dateLine: null, a11yLabel: 'l', a11yHintOpen: 'h', reduceMotion: false,
}

const mount = (node: React.ReactElement) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(node) })
  return tree
}

describe('[ReadingVoice] card path', () => {
  it('Given the card, should bound the opening paragraph at two lines with a tail ellipsis', () => {
    const tree = mount(createElement(ReadingVoice, { ...props, card: true }))
    const opening = tree.root.findAllByType('Text' as never).find((node) => node.children.join('') === 'Opening paragraph that runs long.')!
    expect(opening.props.numberOfLines).toBe(sizes.text.horoscopeLeadLines)
    expect(opening.props.numberOfLines).toBe(2)
    expect(opening.props.ellipsizeMode).toBe('tail')
  })

  it('Given the reading week, should show its weekly sky art at the 2:1 crop above the label row and open mark', () => {
    const tree = mount(createElement(ReadingVoice, { ...props, weekStartIso: '2026-11-02', card: true }))
    const art = tree.root.findByType('WeeklySkyArt' as never)
    expect(art.props.weekKey).toBe('2026-11-02')
    expect(art.props.topOnly).toBe(true)
    expect(art.props.aspectRatio).toBe(sizes.astro.cardArtAspect)
    expect(art.props.aspectRatio).toBe(2)
    expect(tree.root.findAllByType('OpenMark' as never)).toHaveLength(1)
    const texts = tree.root.findAllByType('Text' as never).map((node) => node.children.join(''))
    expect(texts).toEqual(['echoes.sky.horoscope', '5 – 11 Oct', 'A week of doors', 'Opening paragraph that runs long.'])
  })

  it.each(['leo', 'pisces', 'default'])('Given the %s sign, should key the art by the week alone', (sign) => {
    const tree = mount(createElement(ReadingVoice, { ...props, weekStartIso: '2026-11-09', constellationSign: sign as never, card: true }))
    expect(tree.root.findByType('WeeklySkyArt' as never).props.weekKey).toBe('2026-11-09')
  })

  it('Given the card, should bound the title at two lines and cap its line boxes', () => {
    const tree = mount(createElement(ReadingVoice, { ...props, card: true }))
    const texts = tree.root.findAllByType('Text' as never)
    const title = texts.find((node) => node.children.join('') === 'A week of doors')!
    expect(title.props.numberOfLines).toBe(2)
    expect(title.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
  })

  it('Given a press on the card, should wash it and fire a light haptic before opening', () => {
    mocks.impactAsync.mockClear()
    mocks.handleOpen.mockClear()
    const tree = mount(createElement(ReadingVoice, { ...props, card: true }))
    expect(tree.root.findByType('AnimatedView' as never).props.style).toContainEqual({ opacity: 0.5 })
    act(() => { tree.root.findByType('Pressable' as never).props.onPress() })
    expect(mocks.impactAsync).toHaveBeenCalledWith('light')
    expect(mocks.handleOpen).toHaveBeenCalledTimes(1)
  })

  it('Given the card, should offer no share affordance at rest and hand the modal no element override', () => {
    const tree = mount(createElement(ReadingVoice, { ...props, card: true }))
    const modal = tree.root.findByType('ReadingModal' as never)
    expect(modal.props.sunElement).toBeUndefined()
    expect(tree.root.findAll((node) => String(node.type).toLowerCase().includes('share'))).toHaveLength(0)
  })
})
