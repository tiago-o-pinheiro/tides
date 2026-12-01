import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import type { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  user: { id: 'u1', dreamJournalEnabled: true } as Record<string, unknown>,
  carries: true,
  dreams: [] as Models.DreamEntry[],
  todayDream: null as Models.DreamEntry | null,
  dreamsArgs: null as unknown,
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({ usePlatformFeature: () => mocks.carries }))
vi.mock('../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('./use-journey-dreams', () => ({
  useJourneyDreams: (args: unknown) => {
    mocks.dreamsArgs = args
    return { dreams: mocks.dreams, hasMore: false, loadMore: vi.fn() }
  },
}))
vi.mock('./use-today-dream', () => ({ useTodayDream: () => mocks.todayDream }))
vi.mock('../../../common/components', () => ({}))
vi.mock('../../language', () => ({}))
vi.mock('./journey-sky', () => ({ skyFromEntry: () => ({}) }))
vi.mock('./dream-list-cache', () => ({ isPendingDreamId: (id: string) => id.startsWith('pending:') }))

import type { DiaryViewDeps } from './diary-day-view'
import { useDiaryNights } from './use-diary-nights'

const now = new Date(2026, 9, 15, 12)
const deps = {
  t: (key: string, args?: Record<string, string>) => (args ? `${key} ${Object.values(args).join('|')}` : key),
  language: 'en',
  localisedMoodWords: ['a', 'b', 'c', 'd', 'e'],
  moodFallback: 'x',
  now,
} as unknown as DiaryViewDeps

const dream = (localDayKey: string): Models.DreamEntry => ({
  id: `dream-${localDayKey}`, userId: 'u1', localDayKey, capturedAt: `${localDayKey}T07:00:00.000Z`,
  moodSlot: 1, descriptor: 'Heavy', text: 'water', createdAt: '', updatedAt: '',
})

const entry = (iso: string) => ({ capturedAt: iso }) as Models.MoodEntry

const mount = (entries: Models.MoodEntry[] = [], diaryHasNextPage = false) => {
  let result!: ReturnType<typeof useDiaryNights>
  const Probe = () => {
    result = useDiaryNights({ entries, diaryHasNextPage, ready: true, deps })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return result
}

describe('[useDiaryNights]', () => {
  beforeEach(() => {
    mocks.user = { id: 'u1', dreamJournalEnabled: true }
    mocks.carries = true
    mocks.dreams = []
    mocks.todayDream = null
  })

  it('Given dreams on and no dream noted for last night, should offer the door for today only', () => {
    const { nights } = mount()

    expect(nights).toHaveLength(1)
    expect(nights[0]).toMatchObject({ kind: 'door', dayKey: '2026-10-15', dreamId: null })
  })

  it('Given a dream already noted for the current day, should offer no door', () => {
    mocks.dreams = [dream('2026-10-15')]

    const { nights } = mount()

    expect(nights.map((night) => night.kind)).toEqual(['dream'])
  })

  it('Given the dreams switch off, should offer no door and show no empty promise', () => {
    mocks.user = { id: 'u1', dreamJournalEnabled: false }

    expect(mount().nights).toEqual([])
  })

  it('Given a platform without dreams, should show no night at all', () => {
    mocks.carries = false

    expect(mount().nights).toEqual([])
  })

  it('Given more diary pages to come, should hide dreams older than the oldest day shown', () => {
    mocks.dreams = [dream('2026-10-10'), dream('2026-06-01')]

    const { nights } = mount([entry(new Date(2026, 9, 8, 9).toISOString())], true)

    expect(nights.filter((night) => night.kind === 'dream').map((night) => night.dayKey)).toEqual(['2026-10-10'])
  })

  it('Given a night of yesterday with a dream, should label it by the weekday of that night, not the waking day', () => {
    mocks.dreams = [dream('2026-10-14')]

    const night = mount().nights.find((item) => item.kind === 'dream')!

    expect(night.eyebrow).toBe('journey.night.eyebrow journey.date.weekday.long.2')
  })
})
