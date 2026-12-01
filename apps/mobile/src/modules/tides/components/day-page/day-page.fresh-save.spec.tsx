import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { type DayReadingState } from './lib/day-reading-state'

const mocks = vi.hoisted(() => ({
  reserve: null as Record<string, unknown> | null,
  reading: { kind: 'waiting' } as DayReadingState,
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
    useWindowDimensions: () => ({ fontScale: 1, width: 390 }),
  }
})
vi.mock('react-native-reanimated', async () => {
  const { useRef } = await import('react')
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Easing: { bezier: () => (progress: number) => progress },
    useSharedValue: (value: unknown) => useRef({ value }).current,
    useAnimatedScrollHandler: (handler: (event: unknown) => void) => (event: { nativeEvent: unknown }) => handler(event.nativeEvent),
    runOnJS: (callback: unknown) => callback,
    LayoutAnimationConfig: primitive('LayoutAnimationConfig'),
    default: { ScrollView: primitive('ScrollView'), Text: primitive('Text'), View: primitive('AnimatedView') },
  }
})
vi.mock('../../you/hooks/use-animated-cover-scroll', () => ({
  useAnimatedCoverScroll: () => ({ scrollY: { value: 0 }, scrollHandler: () => {}, isOverCover: false }),
}))
vi.mock('./title-reserve', () => ({
  TitleReserve: (props: Record<string, unknown>) => {
    mocks.reserve = props
    return null
  },
}))
vi.mock('./hooks/use-title-arrival', () => ({ useTitleArrival: () => ({}) }))
vi.mock('./reading-slip/hooks/use-slip-arrival', () => ({
  useSlipArrival: <State,>(state: State) => ({ shown: state, arrival: 0, contentStyle: { opacity: 1 } }),
}))
vi.mock('../tides-signature', () => ({
  TidesSignature: (props: Record<string, unknown>) => createElement('TidesSignature', props),
}))
vi.mock('../../../../common/components/wait-line', () => ({
  WaitLine: (props: Record<string, unknown>) => createElement('WaitLine', props),
}))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 56, bottom: 34 }) }))
vi.mock('@tides/ui', () => {
  const primitive =
    (name: string) => (props: Record<string, unknown>) =>
      createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Button: primitive('Button'),
    ChromeGlyph: primitive('ChromeGlyph'),
    FooterApron: primitive('FooterApron'),
    FooterEdgeFalloff: primitive('FooterEdgeFalloff'),
    Plate: primitive('Plate'),
    QuietAction: primitive('QuietAction'),
    SectionHeader: primitive('SectionHeader'),
    ScrollEdgeMask: primitive('ScrollEdgeMask'),
    Skeleton: primitive('Skeleton'),
    SkeletonText: primitive('SkeletonText'),
  }
})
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
vi.mock('../../../../common/components', () => ({ useHazeClearance: () => {} }))
vi.mock('../../../language', () => ({
  useTranslate: () => (key: string) => key,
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
vi.mock('./hooks/use-day-reading', () => ({ useDayReading: () => ({ reading: mocks.reading, settled: true }) }))
vi.mock('./hooks/use-day-extras', () => ({ useDayExtras: () => ({ extras: null }) }))
vi.mock('./hooks/use-label-correction', () => ({ useLabelCorrection: () => ({ remove: vi.fn(), restore: vi.fn() }) }))
vi.mock('./hooks/use-thread-choice', () => ({ useThreadChoice: () => ({ keep: vi.fn(), decline: vi.fn() }) }))
vi.mock('./hooks/use-kept-words', () => ({ useKeptWords: () => null }))
vi.mock('./kept-words-plate', () => ({
  KeptWordsPlate: (props: Record<string, unknown>) => createElement('KeptWordsPlate', props),
}))

import { clearReadingWaitClock, markReadingRequested } from '../../hooks/reading-wait-clock'
import { DayPage } from './day-page'

const NOW = new Date(2026, 10, 13, 21, 40, 0)
const SERVER_ENTRY_ID = 'entry-server-1'

const entryCapturedSecondsAgo = (seconds: number): Models.MoodEntry =>
  ({
    id: SERVER_ENTRY_ID,
    descriptor: 'inquieto',
    moodSlot: 3,
    intensity: 4,
    reflection: 'Otra vez la reunión de los jueves.',
    capturedAt: new Date(NOW.getTime() - seconds * 1000).toISOString(),
  }) as Models.MoodEntry

const render = (entry: Models.MoodEntry) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(DayPage, { entry, origin: 'composer', backLabel: 'Diario', safetyConcern: false, onClose: () => {} }),
    )
  })
  return renderer.root
}

describe('[DayPage] right after a save', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    clearReadingWaitClock()
    mocks.reserve = null
    mocks.reading = { kind: 'waiting' }
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the save just landed under its server id, should start the wait at stage 0 with the title bar and the reading bars', () => {
    markReadingRequested(SERVER_ENTRY_ID)
    const root = render(entryCapturedSecondsAgo(0))
    expect(root.findByType('WaitLine' as never).props.stage).toBe(0)
    expect(mocks.reserve).toMatchObject({ reserving: true, replacedByTitle: false })
    expect(root.findAllByType('SkeletonText' as never)).toHaveLength(1)
  })

  it('Given a fresh entry whose wait was never recorded, should count from its capture and still hold the bars', () => {
    const root = render(entryCapturedSecondsAgo(2))
    expect(root.findByType('WaitLine' as never).props.stage).toBe(0)
    expect(mocks.reserve).toMatchObject({ reserving: true })
    expect(root.findAllByType('SkeletonText' as never)).toHaveLength(1)
  })

  it('Given an entry saved long ago whose reading never came, should rest without bars', () => {
    const root = render(entryCapturedSecondsAgo(10 * 60))
    expect(root.findByType('WaitLine' as never).props.stage).toBe(3)
    expect(mocks.reserve).toMatchObject({ reserving: false })
    expect(root.findAllByType('SkeletonText' as never)).toHaveLength(0)
  })
})
