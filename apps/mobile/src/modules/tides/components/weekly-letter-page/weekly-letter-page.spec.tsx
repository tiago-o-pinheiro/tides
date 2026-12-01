import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { delay, duration, easing, layout, sizes, typography } from '@tides/styleguide'

const mocks = vi.hoisted(() => ({
  fontScale: 1,
  reduceMotion: false,
  rise: vi.fn((args: unknown) => ({ rise: args })),
}))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View', ScrollView: 'ScrollView',
  StyleSheet: { create: (value: unknown) => value },
  Platform: { OS: 'ios', select: (choices: Record<string, unknown>) => choices.ios },
  useWindowDimensions: () => ({ fontScale: mocks.fontScale, width: 400 }),
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  default: {
    View: (props: { children?: ReactNode }) => createElement('AnimatedView', props, props.children),
    ScrollView: (props: { children?: ReactNode }) => createElement('ScrollView', props, props.children),
  },
}))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 56, bottom: 0 }) }))
vi.mock('../../you/hooks/use-animated-cover-scroll', () => ({ useAnimatedCoverScroll: () => ({ scrollY: { value: 0 }, scrollHandler: vi.fn(), isOverCover: true }) }))
vi.mock('../../../../common/components/cell-image', () => ({ CellCover: 'CellCover' }))
vi.mock('../../../../common/hooks/use-now-band', () => ({ useNowBand: () => 'dusk' }))
vi.mock('../page-chrome-row', () => ({ PageChromeRow: (props: { children?: ReactNode }) => createElement('PageChromeRow', props, props.children) }))
vi.mock('../../../../common/lib/rise-entering', () => ({ riseEntering: mocks.rise }))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => mocks.reduceMotion }))
vi.mock('../../../language', () => ({ useTranslate: () => (key: string, args?: Record<string, string>) => `${key}${args ? JSON.stringify(args) : ''}` }))
vi.mock('@tides/ui', () => {
  const container = (name: string) => (props: { children?: ReactNode }) => createElement(name, props, props.children)
  return { ScrollEdgeMask: container('ScrollEdgeMask'), Plate: container('Plate'), IconButton: 'IconButton', SectionHeader: 'SectionHeader', Well: 'Well' }
})
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ scheme: 'dark', colors: palettes.dark }),
    byScheme: <T,>(build: (colors: unknown, scheme: string) => T) => (scheme: 'dark' | 'light') => build(palettes[scheme], scheme),
  }
})

import { WeeklyLetterPage } from './weekly-letter-page'

const weekly: Models.InsightItem = {
  id: 'letter', userId: 'u1', moodEntryId: null, cadence: 'weekly', source: 'ai', locale: 'en',
  title: 'An open door', body: 'The first paragraph.\n\nThe closing paragraph.', createdAt: '2026-10-20T12:00:00Z',
  contextJson: { weekStart: '2026-10-05', weekEnd: '2026-10-12' },
}

const mount = (node: React.ReactElement) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => { tree = TestRenderer.create(node) })
  return tree
}
const host = (tree: TestRenderer.ReactTestRenderer, type: string) => tree.root.findAllByType(type as never)
const flat = (style: unknown): Record<string, unknown> => Object.assign({}, ...[style].flat(Infinity).filter(Boolean) as object[])

beforeEach(() => { mocks.fontScale = 1; mocks.reduceMotion = false; mocks.rise.mockClear() })

describe('[WeeklyLetterPage]', () => {
  it('Given a weekly letter, should render the range eyebrow and the 28pt title as a header', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    const texts = host(tree, 'Text')
    const eyebrow = texts[0]!
    expect(eyebrow.props.numberOfLines).toBe(1)
    expect(eyebrow.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.eyebrow)
    const title = texts.find((node) => node.children.join('') === weekly.title)!
    expect(flat(title.props.style).fontSize).toBe(28)
    expect(title.props.accessibilityRole).toBe('header')
    expect(title.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.title)
  })

  it('Given a letter without a week window, should omit the range eyebrow', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly: { id: weekly.id, userId: weekly.userId, moodEntryId: null, cadence: 'weekly', source: 'ai', locale: 'en', title: weekly.title, body: weekly.body, createdAt: weekly.createdAt }, onBack: vi.fn() }))
    expect(host(tree, 'Text').map((node) => node.children.join(''))).toEqual([weekly.title, 'The first paragraph.', 'The closing paragraph.'])
  })

  it('Given paragraphs, should hold every one inside a single raised plate in 20pt italic', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    const plates = host(tree, 'Plate')
    expect(plates).toHaveLength(1)
    expect(plates[0]!.props.variant).toBe('raised')
    const paragraphs = plates[0]!.findAllByType('Text' as never)
    expect(paragraphs.map((node) => node.children.join(''))).toEqual(['The first paragraph.', 'The closing paragraph.'])
    for (const paragraph of paragraphs) {
      expect(flat(paragraph.props.style)).toMatchObject({ fontSize: typography.voice.fontSize, fontFamily: typography.voice.fontFamily })
      expect(paragraph.props.maxFontSizeMultiplier).toBe(sizes.fontScaleCeiling.body)
    }
  })

  it('Given the page, should hold no SectionHeader, no quote well and no share text', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    expect(host(tree, 'SectionHeader')).toHaveLength(0)
    expect(host(tree, 'Well')).toHaveLength(0)
    expect(JSON.stringify(tree.toJSON())).not.toMatch(/share|provenance|entryCount|moodIdx/)
  })

  it('Given the page, should lead the scrolling content with a full-bleed hour-band cover', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    const covers = host(tree, 'CellCover')
    expect(covers).toHaveLength(1)
    expect(covers[0]!.props).toMatchObject({ cell: { band: 'dusk', word: 'bien' }, height: 400 * sizes.cellImage.coverAspect, ownsStatusBar: true })
    expect(host(tree, 'ScrollView')[0]!.findAllByType('CellCover' as never)).toHaveLength(1)
    expect(flat(covers[0]!.parent!.props.style)).toMatchObject({ marginHorizontal: -layout.screenGutter })
  })

  it('Given the page, should float a back disc over the cover that sits on the image and lifts to the floating fill later', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    expect(host(tree, 'IconButton')[0]!.props).toMatchObject({ onImage: true, floating: true, glyph: 'back', accessibilityLabel: 'sky.page.back.a11y' })
    expect(host(tree, 'IconButton')[0]!.parent!.type).toBe('PageChromeRow')
  })

  it('Given the disc press, should call back', () => {
    const onBack = vi.fn()
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack }))
    act(() => host(tree, 'IconButton')[0]!.props.onPress())
    expect(onBack).toHaveBeenCalledOnce()
  })

  it('Given the entrance, should rise the head then the plate 100ms later on silk, through the shared builder', () => {
    mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    expect(mocks.rise).toHaveBeenNthCalledWith(1, { ms: duration.breeze, ease: easing.silk, reduceMotion: false })
    expect(mocks.rise).toHaveBeenNthCalledWith(2, { ms: duration.breeze, delayMs: delay.tick, ease: easing.silk, reduceMotion: false })
  })

  it('Given reduce motion, should hand it to the builder so the entrance is a plain fade', () => {
    mocks.reduceMotion = true
    mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    expect(mocks.rise.mock.calls.every(([args]) => (args as { reduceMotion: boolean }).reduceMotion)).toBe(true)
  })

  it.each([1, 2, 0.85])('Given font scale %s, should mask from under the clock to 48 pt below it in every scheme', (fontScale) => {
    mocks.fontScale = fontScale
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    expect(host(tree, 'ScrollEdgeMask')[0]!.props).toMatchObject({ fadeStart: 52, fadeEnd: 104, everyScheme: true })
  })

  it('Given a large font scale, should hand the title a line height that never grows past the ceiling', () => {
    mocks.fontScale = 2
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))
    const title = host(tree, 'Text').find((node) => node.children.join('') === weekly.title)!
    expect(flat(title.props.style).lineHeight).toBeLessThanOrEqual(typography.title2.lineHeight * sizes.fontScaleCeiling.title)
  })

  it('Given the cover, should paint nothing solid behind the disc or the status bar', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))

    expect(host(tree, 'StatusScrim')).toHaveLength(0)
  })

  it('Given the cover, should keep the scroll mask lifted while the cover is under the status bar', () => {
    const tree = mount(createElement(WeeklyLetterPage, { weekly, onBack: vi.fn() }))

    expect(host(tree, 'ScrollEdgeMask')[0]!.props.restUntil).toBeCloseTo(400 * (2 / 3) - (56 + 48))
  })
})
