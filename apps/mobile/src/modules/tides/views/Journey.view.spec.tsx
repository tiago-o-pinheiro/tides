import { createElement, type ReactNode } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { darkColors, ecoBottomReserve } from '@tides/styleguide'
import type { DiaryRow } from '../hooks/diary-rows'

const mocks = vi.hoisted(() => ({
  entries: { entries: [] as unknown[], isLoading: false, isError: false, paging: { hasNextPage: false, isFetchingNextPage: false, loadNextPage: vi.fn(), retryFirstPage: vi.fn() } },
  nights: { nights: [] as { kind: string }[], hasMoreDreams: false, loadMoreDreams: vi.fn() },
  rows: { rows: [] as unknown[], hasDays: false },
  arrival: { focusedNightDayKey: null as string | null },
  arrivalArgs: null as null | { nightDayKey: string | null; onArrived?: () => void },
  entranceOpen: true,
}))

vi.mock('react-native', () => ({
  Text: 'Text', View: 'View', FlatList: 'FlatList',
  StyleSheet: { create: (value: unknown) => value },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: { bezier: () => (t: number) => t },
  useSharedValue: (value: number) => ({ value }),
  default: { View: 'AnimatedView' },
}))
vi.mock('../lib/diary-entering', () => ({
  diaryHeadingEntering: () => 'heading-entering',
  diaryFadeEntering: () => 'fade-entering',
  diaryEmptyEntering: () => 'empty-entering',
  diaryRowEntering: ({ index, entranceOpen }: { index: number; entranceOpen: boolean }) =>
    entranceOpen && index < 8 ? `row-${index}` : undefined,
}))
vi.mock('../lib/exit-keyframe', () => ({ exitKeyframe: 'exit' }))
vi.mock('../hooks/use-entrance-window', () => ({ useEntranceWindow: () => mocks.entranceOpen }))
vi.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) }))
vi.mock('@tides/ui', () => ({
  ScrollEdgeMask: (props: { children?: ReactNode }) => createElement('ScrollEdgeMask', props, props.children),
  SectionHeader: 'SectionHeader',
  TitleRow: (props: { children?: ReactNode; trailing?: ReactNode }) => createElement('TitleRow', null, props.children, props.trailing),
}))
vi.mock('@tides/ui/theme', () => ({
  useTheme: () => ({ scheme: 'dark', colors: darkColors }),
  byScheme: (build: (colors: typeof darkColors, scheme: 'dark') => unknown) => () => build(darkColors, 'dark'),
}))
vi.mock('../../../common/components', () => ({ SkyCanvas: 'SkyCanvas' }))
vi.mock('../../../common/hooks/use-reduce-motion', () => ({ useReduceMotion: () => false }))
vi.mock('../../../core/app/hooks/use-time-of-day-refresh', () => ({ useTimeOfDayRefresh: () => 'evening' }))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../components/avatar-button', () => ({ AvatarButton: 'AvatarButton' }))
vi.mock('../components/diary/day-card', () => ({ DayCard: 'DayCard' }))
vi.mock('../components/diary/diary-page-error', () => ({ DiaryPageError: 'DiaryPageError' }))
vi.mock('../components/diary/diary-empty', () => ({ DiaryEmpty: 'DiaryEmpty' }))
vi.mock('../components/diary/dream-intro', () => ({ DreamIntro: 'DreamIntro' }))
vi.mock('../components/diary/month-header', () => ({ MonthHeader: 'MonthHeader' }))
vi.mock('../components/diary/night-band', () => ({ NightBand: 'NightBand' }))
vi.mock('../components/diary/week-header', () => ({ WeekHeader: 'WeekHeader' }))
vi.mock('../components/journey-loading-more', () => ({ JourneyLoadingMore: 'JourneyLoadingMore' }))
vi.mock('../hooks/use-diary-anniversary', () => ({ useDiaryAnniversary: () => null }))
vi.mock('../hooks/use-diary-entries', () => ({ useDiaryEntries: () => mocks.entries }))
vi.mock('../hooks/use-diary-nights', () => ({ useDiaryNights: () => mocks.nights }))
vi.mock('../hooks/use-diary-rows', () => ({ useDiaryRows: () => mocks.rows }))
vi.mock('../hooks/use-diary-view-deps', () => ({ useDiaryViewDeps: () => ({}) }))
vi.mock('../hooks/use-night-arrival', () => ({
  useNightArrival: (args: { nightDayKey: string | null; onArrived?: () => void }) => {
    mocks.arrivalArgs = args
    return { ...mocks.arrival, handleScrollToIndexFailed: vi.fn() }
  },
}))

import { JourneyView } from './Journey.view'

const dayRow = (id: string, railRole = 'middle') => ({ kind: 'day', key: id, railRole, day: { id } })

const mount = (props: Partial<Parameters<typeof JourneyView>[0]> = {}) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(createElement(JourneyView, props))
  })
  return tree
}
const list = (tree: TestRenderer.ReactTestRenderer) => tree.root.findByType('FlatList' as never)
const inAct = (node: React.ReactElement) => {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(node)
  })
  return rendered
}
const header = (tree: TestRenderer.ReactTestRenderer) => inAct(list(tree).props.ListHeaderComponent)
const renderRow = (tree: TestRenderer.ReactTestRenderer, row: unknown) =>
  inAct(list(tree).props.renderItem({ item: row }) as never)

describe('[JourneyView] the Diario', () => {
  beforeEach(() => {
    mocks.entries = { entries: [], isLoading: false, isError: false, paging: { hasNextPage: false, isFetchingNextPage: false, loadNextPage: vi.fn(), retryFirstPage: vi.fn() } }
    mocks.nights = { nights: [], hasMoreDreams: false, loadMoreDreams: vi.fn() }
    mocks.rows = { rows: [], hasDays: false }
    mocks.arrival = { focusedNightDayKey: null }
    mocks.arrivalArgs = null
    mocks.entranceOpen = true
  })

  it('Given the Diario list, should draw the sky without its star dots', () => {
    expect(mount().root.findByType('SkyCanvas' as never).props.showStars).toBe(false)
  })

  it('Given the person can open You, should seat the avatar beside the heading with the You label', () => {
    const head = header(mount({ onOpenYou: vi.fn(), userName: 'Mara' }))

    expect(head.root.findByType('AvatarButton' as never).props).toMatchObject({
      name: 'Mara',
      accessibilityLabel: 'you.avatar.a11y',
    })
  })

  it('Given no way to open You, should draw no avatar', () => {
    expect(header(mount()).root.findAllByType('AvatarButton' as never)).toHaveLength(0)
  })

  it('Given no entries, should show the heading and sub, then the plain empty lines with no moon, counter or invitation', () => {
    const tree = mount()
    const head = header(tree)

    expect(head.root.findByType('SectionHeader' as never).props).toMatchObject({
      title: 'journey.heading',
      sub: 'journey.sub',
    })
    expect(head.root.findAllByType('DiaryEmpty' as never)).toHaveLength(1)
    expect(list(tree).props.data).toEqual([])
  })

  it('Given no entries, should hand the empty state the Today switch', () => {
    const onGoToday = vi.fn()

    expect(header(mount({ onGoToday })).root.findByType('DiaryEmpty' as never).props.onGoToday).toBe(onGoToday)
  })

  it('Given only the open door for last night, should still show the empty lines because nothing is written yet', () => {
    mocks.nights = { nights: [{ kind: 'door' }], hasMoreDreams: false, loadMoreDreams: vi.fn() }
    mocks.rows = { rows: [{ kind: 'night', key: 'night-1' }], hasDays: false }

    expect(header(mount()).root.findAllByType('DiaryEmpty' as never)).toHaveLength(1)
  })

  it('Given sixty entries, should pin no header, keep stable keys without removeClippedSubviews and clear the tab-bar veil at the end', () => {
    const rows: unknown[] = [{ kind: 'month', key: 'month-2026-10', monthIndex: 9, year: null }, ...Array.from({ length: 60 }, (_, i) => dayRow(`e${i}`))]
    mocks.rows = { rows, hasDays: true }
    const tree = mount()
    const props = list(tree).props

    expect(props.stickyHeaderIndices).toBeUndefined()
    expect(props.contentContainerStyle).toContainEqual({ paddingBottom: ecoBottomReserve(0) })
    expect(props.keyExtractor(rows[1] as DiaryRow)).toBe('e0')
    expect(props.removeClippedSubviews).toBeUndefined()
    expect(header(tree).root.findAllByType('DiaryEmpty' as never)).toHaveLength(0)
  })

  it('Given a day row, should forward the tap to the day opener', () => {
    const onOpenDay = vi.fn()
    mocks.rows = { rows: [dayRow('e1')], hasDays: true }
    const tree = mount({ onOpenDay })

    renderRow(tree, dayRow('e1')).root.findByType('DayCard' as never).props.onOpen('e1')

    expect(onOpenDay).toHaveBeenCalledWith('e1')
  })

  it('Given a night row, should forward the dream and compose taps and mark the focused band', () => {
    const onOpenDream = vi.fn()
    const onComposeDream = vi.fn()
    mocks.arrival = { focusedNightDayKey: '2026-10-15' }
    const tree = mount({ onOpenDream, onComposeDream })
    const band = renderRow(tree, { kind: 'night', key: 'night-2026-10-15', railRole: 'middle', night: { dayKey: '2026-10-15' } }).root.findByType('NightBand' as never)

    band.props.onOpenDream('dream-1')
    band.props.onComposeDream('2026-10-15')

    expect(band.props.focused).toBe(true)
    expect(onOpenDream).toHaveBeenCalledWith('dream-1')
    expect(onComposeDream).toHaveBeenCalledWith('2026-10-15')
  })

  it('Given the end of the list, should load more diary pages first and dream pages only after the diary ends', () => {
    mocks.entries.paging.hasNextPage = true
    mocks.nights.hasMoreDreams = true
    const tree = mount()

    act(() => list(tree).props.onEndReached())
    expect(mocks.entries.paging.loadNextPage).toHaveBeenCalledTimes(1)
    expect(mocks.nights.loadMoreDreams).not.toHaveBeenCalled()

    mocks.entries.paging.hasNextPage = false
    const done = mount()
    act(() => list(done).props.onEndReached())
    expect(mocks.nights.loadMoreDreams).toHaveBeenCalledTimes(1)
  })

  it('Given a night to arrive at, should pass it to the arrival hook with its done callback', () => {
    const onNightFocused = vi.fn()
    mount({ focusNightDayKey: '2026-10-15', onNightFocused })

    expect(mocks.arrivalArgs).toMatchObject({ nightDayKey: '2026-10-15', onArrived: onNightFocused })
  })

  it('Given a failed first load with nothing cached, should say so and offer to try again', () => {
    mocks.entries.isError = true

    const error = header(mount()).root.findByType('DiaryPageError' as never)

    expect(error.props.messageKey).toBe('journey.error')
    act(() => error.props.onRetry())
    expect(mocks.entries.paging.retryFirstPage).toHaveBeenCalledTimes(1)
  })

  it('Given a failed refresh with days already cached, should keep the days and show no error', () => {
    mocks.entries.isError = true
    mocks.rows.hasDays = true

    expect(header(mount()).root.findAllByType('DiaryPageError' as never)).toHaveLength(0)
  })

  it('Given the scroll mask, should run it in every scheme so Dark fades text under the clock', () => {
    expect(mount().root.findByType('ScrollEdgeMask' as never).props.everyScheme).toBe(true)
  })

  it('Given the header block, should carry no bottom padding, rise in and name the page level', () => {
    const head = header(mount())
    const block = head.root.findByType('AnimatedView' as never)

    expect(block.props.entering).toBe('heading-entering')
    expect(block.props.style).toContainEqual(expect.objectContaining({ paddingTop: expect.any(Number) }))
    expect(JSON.stringify(block.props.style)).not.toMatch(/paddingBottom":[1-9]/)
    expect(head.root.findByType('SectionHeader' as never).props.level).toBe('page')
  })

  it('Given the first viewport of rows, should hand rows below the eighth no entering while the window is open', () => {
    const mountedRow = (index: number) =>
      inAct(list(mount()).props.renderItem({ item: dayRow(`e${index}`), index }) as never).root.findByType('AnimatedView' as never)

    expect(mountedRow(0).props.entering).toBe('row-0')
    expect(mountedRow(7).props.entering).toBe('row-7')
    expect(mountedRow(8).props.entering).toBeUndefined()
  })

  it('Given the entrance window has closed, should mount a new row with no entering', () => {
    mocks.entranceOpen = false
    const row = inAct(list(mount()).props.renderItem({ item: dayRow('e1'), index: 0 }) as never)

    expect(row.root.findByType('AnimatedView' as never).props.entering).toBeUndefined()
  })

  it('Given the loading state, should fade the line in and out; given empty, fade the empty lines in', () => {
    mocks.entries.isLoading = true
    const loading = header(mount())
    expect(loading.root.findAllByType('AnimatedView' as never).some((node) => node.props.exiting === 'exit' && node.props.entering === 'fade-entering')).toBe(true)

    mocks.entries.isLoading = false
    const empty = header(mount())
    expect(empty.root.findAllByType('AnimatedView' as never).some((node) => node.props.entering === 'empty-entering')).toBe(true)
  })
})
