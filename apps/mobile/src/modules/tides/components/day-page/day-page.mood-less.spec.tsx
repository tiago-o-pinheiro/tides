import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { spacing } from '@tides/styleguide'
import type { KeptWordsOnDay } from '../../../../core/services/cache'
import { type DayReadingState } from './lib/day-reading-state'

const mocks = vi.hoisted(() => ({
  waitStage: 1 as 0 | 1 | 2 | 3,
  reserve: null as Record<string, unknown> | null,
  clearance: [] as Array<number | null>,
  reading: { kind: 'waiting' } as DayReadingState,
  kept: null as KeptWordsOnDay | null,
  keptAskedFor: [] as string[],
  fontScale: 1,
}))

vi.mock('react-native', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: primitive('View'),
    Text: primitive('Text'),
    ScrollView: primitive('ScrollView'),
    StyleSheet: { create: <T,>(styles: T) => styles },
    useWindowDimensions: () => ({ fontScale: mocks.fontScale, width: 390 }),
  }
})
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (progress: number) => progress },
  useSharedValue: (value: number) => ({ value }),
  useAnimatedScrollHandler: (handler: (event: unknown) => void) => (event: { nativeEvent: unknown }) => handler(event.nativeEvent),
  runOnJS: (callback: unknown) => callback,
  default: {
    ScrollView: (props: Record<string, unknown>) =>
      createElement('ScrollView', props, (props as { children?: unknown }).children as never),
    Text: (props: Record<string, unknown>) =>
      createElement('Text', props, (props as { children?: unknown }).children as never),
  },
}))
vi.mock('../../you/hooks/use-animated-cover-scroll', () => ({ useAnimatedCoverScroll: () => ({ scrollY: { value: 0 }, scrollHandler: undefined, isOverCover: true }) }))
vi.mock('./title-reserve', () => ({
  TitleReserve: (props: Record<string, unknown>) => {
    mocks.reserve = props
    return null
  },
}))
vi.mock('./hooks/use-title-arrival', () => ({ useTitleArrival: () => ({}) }))
vi.mock('../../hooks/use-reading-wait-stage', () => ({ useReadingWaitStage: (id: string | null) => (id === null ? 0 : mocks.waitStage) }))
vi.mock('../../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 56, bottom: 34 }) }))
vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
  ChromeGlyph: (props: Record<string, unknown>) => createElement('ChromeGlyph', props),
  FooterApron: (props: Record<string, unknown>) => createElement('FooterApron', props),
  FooterEdgeFalloff: (props: Record<string, unknown>) => createElement('FooterEdgeFalloff', props),
  Plate: (props: Record<string, unknown>) =>
    createElement('Plate', props, (props as { children?: unknown }).children as never),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
  SectionHeader: (props: Record<string, unknown>) => createElement('SectionHeader', props),
  ScrollEdgeMask: (props: Record<string, unknown>) =>
    createElement('ScrollEdgeMask', props, (props as { children?: unknown }).children as never),
}))
vi.mock('@tides/ui/theme', async () => {
  const { palettes } = await vi.importActual<typeof import('@tides/styleguide')>('@tides/styleguide')
  return {
    useTheme: () => ({ colors: palettes.dark, scheme: 'dark' }),
    byScheme: <T,>(build: (colors: unknown) => T) => () => build(palettes.dark),
  }
})
vi.mock('../../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number) => lineHeight,
}))
vi.mock('../../../../common/components', () => ({
  useHazeClearance: (value: number | null) => {
    mocks.clearance.push(value)
  },
}))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string, vars?: Record<string, string>) =>
    vars ? `${key}(${Object.values(vars).join('|')})` : key,
}))
vi.mock('../support-offer', () => ({
  SupportOffer: (props: Record<string, unknown>) => createElement('SupportOffer', props),
}))
vi.mock('../../../../common/components/cell-image', () => ({
  CellCover: (props: Record<string, unknown>) => createElement('CellCover', props),
}))
vi.mock('./day-page-chrome', () => ({
  DayPageChrome: (props: Record<string, unknown>) => createElement('DayPageChrome', props),
}))
vi.mock('./day-words', () => ({
  DayWords: (props: Record<string, unknown>) => createElement('DayWords', props),
}))
vi.mock('./reading-slip', () => ({
  ReadingSlip: (props: Record<string, unknown>) => createElement('ReadingSlip', props),
}))
vi.mock('./hooks/use-day-reading', () => ({ useDayReading: () => ({ reading: mocks.reading, settled: true }) }))
vi.mock('./hooks/use-day-extras', () => ({ useDayExtras: () => ({ extras: null }) }))
vi.mock('./hooks/use-label-correction', () => ({ useLabelCorrection: () => ({ remove: vi.fn(), restore: vi.fn() }) }))
vi.mock('./hooks/use-thread-choice', () => ({ useThreadChoice: () => ({ keep: vi.fn(), decline: vi.fn() }) }))
vi.mock('./day-labels', () => ({ DayLabels: (props: Record<string, unknown>) => createElement('DayLabels', props) }))
vi.mock('./thread-card', () => ({ ThreadCard: (props: Record<string, unknown>) => createElement('ThreadCard', props) }))
vi.mock('./reply-block', () => ({ ReplyBlock: (props: Record<string, unknown>) => createElement('ReplyBlock', props) }))

vi.mock('./hooks/use-kept-words', () => ({
  useKeptWords: (capturedAt: string) => {
    mocks.keptAskedFor.push(capturedAt)
    return mocks.kept
  },
}))
vi.mock('./kept-words-plate', () => ({
  KeptWordsPlate: (props: Record<string, unknown>) => createElement('KeptWordsPlate', props),
}))

import { DayPage } from './day-page'

const ENTRY = {
  id: 'e1',
  descriptor: '',
  moodSlot: null,
  intensity: 4,
  reflection: 'Otra vez la reunión de los jueves.',
  capturedAt: new Date(2026, 9, 15, 21, 40).toISOString(),
  placeLabel: null,
} as unknown as Models.MoodEntry

type DayPageProps = Parameters<typeof DayPage>[0]

const render = (props: Partial<DayPageProps> = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DayPage, {
        entry: ENTRY,
        origin: 'composer',
        backLabel: 'Diario',
        safetyConcern: false,
        onClose: () => {},
        ...props,
      }),
    )
  })
  return renderer.root
}

const flatten = (style: unknown): Record<string, unknown> =>
  (Array.isArray(style) ? style : [style]).reduce<Record<string, unknown>>(
    (merged, layer) => ({ ...merged, ...((layer ?? {}) as Record<string, unknown>) }),
    {},
  )

const blocksUnderEyebrow = (root: TestRenderer.ReactTestInstance) =>
  root
    .findByType('ScrollView' as never)
    .children.filter((child): child is TestRenderer.ReactTestInstance => typeof child !== 'string')
    .flatMap((child) => (typeof child.type === 'string' ? [child] : child.children))
    .filter((child): child is TestRenderer.ReactTestInstance => typeof child !== 'string')
    .filter((child) => child.findAllByType('CellCover' as never).length === 0)
    .slice(1)

const READING: DayReadingState = {
  kind: 'reading',
  reading: { title: 'La reunión que no termina', paragraphs: ['Hablas de la reunión.'], question: null },
}

beforeEach(() => {
  mocks.fontScale = 1
  mocks.reading = READING
  mocks.kept = null
})

describe('[DayPage] an entry with no mood', () => {
  it('Given a place, should hold no capsule and no mood line', () => {
    const root = render({ entry: { ...ENTRY, placeLabel: 'Gràcia, Barcelona' } })

    expect(root.findAllByType('ContextCapsule' as never)).toHaveLength(0)
    expect(root.findAll((node) => String(node.props.accessibilityLabel ?? '').startsWith('day.glance.felt'))).toHaveLength(0)
    expect(root.findAllByProps({ children: 'Gràcia, Barcelona' } as never)).toHaveLength(0)
  })

  it('Given words, should hold them under their header with no divider above them', () => {
    const root = render({ origin: 'reopened' })

    expect(root.findAllByType('SectionHeader' as never).map((header) => header.props.title)).toContain('day.text.title')
    expect(root.findByType('DayWords' as never).props.text).toBe(ENTRY.reflection)
    expect(root.findAll((node) => flatten(node.props.style).height === 1)).toHaveLength(0)
  })

  const isSavedLine = (node: TestRenderer.ReactTestInstance) => node.props.children === 'day.saved'
  const isTitle = (node: TestRenderer.ReactTestInstance) => node.props.accessibilityRole === 'header'
  const holdsWords = (node: TestRenderer.ReactTestInstance) => node.findAllByType('DayWords' as never).length === 1

  it.each([
    ['from the composer, the saved line', 'composer' as const, READING, isSavedLine],
    ['reopened, the reading\'s title', 'reopened' as const, READING, isTitle],
    ['reopened with no reading, the text group', 'reopened' as const, { kind: 'none' } as DayReadingState, holdsWords],
  ])('Given %s next, should seat that block twelve under the eyebrow', (_case, origin, reading, isExpected) => {
    mocks.reading = reading
    const [first] = blocksUnderEyebrow(render({ origin }))

    expect(isExpected(first!)).toBe(true)
    expect(flatten(first!.props.style).marginTop).toBe(spacing[3])
    expect(spacing[3]).toBe(12)
  })

  it('Given a mood, should hold the mood line in its own words and still no capsule', () => {
    const root = render({ entry: { ...ENTRY, descriptor: 'inquieto', moodSlot: 3 } as Models.MoodEntry })

    expect(root.findAllByType('ContextCapsule' as never)).toHaveLength(0)
    const felt = root.findAll((node) => String(node.props.accessibilityLabel ?? '').startsWith('day.glance.felt: '))
    expect(felt.length).toBeGreaterThan(0)
  })
})
