import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { palettes, sizes } from '@tides/styleguide'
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
  extras: null as Models.DayExtras | null,
  extrasAskedFor: vi.fn(),
  remove: vi.fn(),
  restore: vi.fn(),
  keep: vi.fn(),
  decline: vi.fn(),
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
vi.mock('./hooks/use-day-extras', () => ({ useDayExtras: (args: unknown) => { mocks.extrasAskedFor(args); return { extras: mocks.extras } } }))
vi.mock('./hooks/use-label-correction', () => ({ useLabelCorrection: () => ({ remove: mocks.remove, restore: mocks.restore }) }))
vi.mock('./hooks/use-thread-choice', () => ({ useThreadChoice: () => ({ keep: mocks.keep, decline: mocks.decline }) }))
vi.mock('./day-labels', () => ({ DayLabels: (props: { labels: unknown[] }) => props.labels.length > 0 ? createElement('DayLabels', props) : null }))
vi.mock('./thread-card', () => ({ ThreadCard: (props: Record<string, unknown>) => createElement('ThreadCard', props) }))
vi.mock('./title-reserve', () => ({ TitleReserve: () => null }))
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
  descriptor: 'inquieto',
  moodSlot: 3,
  intensity: 4,
  reflection: 'Otra vez la reunión de los jueves.',
  capturedAt: new Date(2026, 9, 15, 21, 40).toISOString(),
  placeLabel: 'Gràcia, Barcelona',
} as Models.MoodEntry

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


const nodeName = (node: TestRenderer.ReactTestInstance): string =>
  typeof node.type === 'string' ? node.type : ''

const order = (root: TestRenderer.ReactTestInstance): string[] =>
  root
    .findByType('ScrollView' as never)
    .findAll((node) => ['Slab', 'ThreadCard'].includes(nodeName(node)), { deep: true })
    .map(nodeName)

const SLAB =createElement('Slab' as never)

const hasSlab = (root: TestRenderer.ReactTestInstance) => root.findAllByType('Slab' as never).length > 0

describe('[DayPage afterThread]', () => {
  beforeEach(() => {
    mocks.reading = { kind: 'reading', reading: { title: 'T', paragraphs: ['p'], question: null } }
    mocks.extras = null
    mocks.kept = null
    mocks.fontScale = 1
  })

  it('Given a composer origin with the reading there, should render the slot last in the scroll', () => {
    mocks.extras = { labels: [], replies: [], canReply: false, support: false, thread: { label: 'la reunión', state: 'open', threadId: null } } as unknown as Models.DayExtras
    const root = render({ afterThread: SLAB })
    const names = order(root)
    expect(names.at(-1)).toBe('Slab')
    expect(names.indexOf('ThreadCard')).toBeLessThan(names.indexOf('Slab'))
  })

  it('Given the AI-off text, should render the slot', () => {
    mocks.reading = { kind: 'off' }
    expect(hasSlab(render({ afterThread: SLAB }))).toBe(true)
  })

  it('Given the reading is waiting, should not render the slot', () => {
    mocks.reading = { kind: 'waiting' }
    expect(hasSlab(render({ afterThread: SLAB }))).toBe(false)
  })

  it('Given a support day, should not render the slot', () => {
    mocks.reading = { kind: 'support' }
    expect(hasSlab(render({ afterThread: SLAB }))).toBe(false)
    mocks.reading = { kind: 'reading', reading: { title: 'T', paragraphs: ['p'], question: null } }
    expect(hasSlab(render({ afterThread: SLAB, safetyConcern: true }))).toBe(false)
  })

  it('Given a reopened page, should not render the slot', () => {
    expect(hasSlab(render({ afterThread: SLAB, origin: 'reopened' }))).toBe(false)
  })

  it('Given no slot, should render as before', () => {
    expect(hasSlab(render())).toBe(false)
  })
})
