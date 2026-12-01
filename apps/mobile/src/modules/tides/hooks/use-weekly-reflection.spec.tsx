import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { clearQueryStore, setQueryData } from '@tides/react-kit'

const getMock = vi.fn()
const weeklyWriteMock = vi.fn()
const platform = vi.hoisted(() => ({ carriesAstrology: true }))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => platform.carriesAstrology,
}))

vi.mock('react-native', () => ({
  AppState: { addEventListener: () => ({ remove: () => {} }) },
}))
vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))
vi.mock('@sentry/react-native', () => ({ captureMessage: vi.fn() }))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => getMock(...args) },
  useAuth: () => ({ user: { id: 'u1' } }),
}))

vi.mock('../../../core/services/cache', () => ({
  currentInsightCache: { write: vi.fn() },
  weeklyReflectionCache: { write: (...args: unknown[]) => weeklyWriteMock(...args) },
}))

vi.mock('../../language/language-context', () => ({
  useLanguageContext: () => ({ language: 'es' }),
}))

vi.mock('./use-today-entry', () => ({
  useTodayEntry: () => ({ data: null }),
}))

import { useWeeklyReflection } from './use-insight-poller'
import { signalWeeklyReflectionMayBeDue } from './weekly-reflection-signal'

const WEEKLY_QUERY_KEY = ['insight', 'current', 'weekly', 'u1', 'es']

const NOW = new Date(2026, 6, 22, 10, 0, 0)
const RUNNING_WEEK_MONDAY = '2026-07-20'
const PREVIOUS_WEEK_MONDAY = '2026-07-13'

const weekly = (weekEnd: string, id = 'weekly-1'): Models.InsightItem => ({
  id,
  userId: 'u1',
  moodEntryId: null,
  cadence: 'weekly',
  source: 'ai',
  locale: 'es',
  title: 'La semana',
  body: 'Cuerpo',
  contextJson: { weekEnd, weekStart: '2026-07-13' },
  createdAt: '2026-07-20T09:00:00.000Z',
})

let observed: Models.InsightItem | null = null

const Probe = ({ enabled }: { enabled: boolean }) => {
  observed = useWeeklyReflection(enabled).weekly
  return null
}

const render = async (enabled = true): Promise<TestRenderer.ReactTestRenderer> => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, { enabled }))
  })
  return renderer
}

describe('[useWeeklyReflection]', () => {
  beforeEach(() => {
    platform.carriesAstrology = true
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
    clearQueryStore()
    getMock.mockReset()
    weeklyWriteMock.mockReset()
    observed = null
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given a platform without the astrology feature, should fetch and show the weekly letter', async () => {
    platform.carriesAstrology = false
    getMock.mockResolvedValue(weekly(PREVIOUS_WEEK_MONDAY, 'ios-letter'))

    const renderer = await render()

    expect(getMock).toHaveBeenCalledWith('/insights/current', {
      params: { locale: 'es', cadence: 'weekly' },
    })
    expect(observed?.id).toBe('ios-letter')
    expect(weeklyWriteMock).toHaveBeenCalled()
    await act(async () => renderer.unmount())
  })

  it('Given a persisted weekly from an older week, should keep showing it and fetch once for the completed week', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(PREVIOUS_WEEK_MONDAY, 'stale'))
    getMock.mockResolvedValue(weekly(RUNNING_WEEK_MONDAY, 'fresh'))

    const renderer = await render()

    expect(getMock).toHaveBeenCalledTimes(1)
    expect(observed?.id).toBe('fresh')
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given a persisted weekly already covering the completed week, should not fetch again', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(RUNNING_WEEK_MONDAY, 'fresh'))

    const renderer = await render()

    expect(getMock).not.toHaveBeenCalled()
    expect(observed?.id).toBe('fresh')
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given a stale persisted weekly and no network, should keep the last known weekly on screen', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(PREVIOUS_WEEK_MONDAY, 'stale'))
    getMock.mockRejectedValue(new Error('offline'))

    const renderer = await render()

    expect(observed?.id).toBe('stale')
    expect(weeklyWriteMock).not.toHaveBeenCalledWith(null)
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given no persisted weekly, should let the query fetch once without a duplicate refetch', async () => {
    getMock.mockResolvedValue(null)

    const renderer = await render()

    expect(getMock).toHaveBeenCalledTimes(1)
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given a mood entry was created and no weekly has arrived, should poll and stop once the new weekly lands', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(PREVIOUS_WEEK_MONDAY, 'stale'))
    getMock.mockResolvedValue(weekly(PREVIOUS_WEEK_MONDAY, 'stale'))

    const renderer = await render()
    getMock.mockClear()

    await act(async () => {
      signalWeeklyReflectionMayBeDue()
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100)
    })
    expect(getMock).toHaveBeenCalledTimes(1)

    getMock.mockResolvedValue(weekly(RUNNING_WEEK_MONDAY, 'fresh'))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100)
    })
    expect(observed?.id).toBe('fresh')

    getMock.mockClear()
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000)
    })
    expect(getMock).not.toHaveBeenCalled()
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given the weekly never arrives, should stop polling at the ceiling instead of forever', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(PREVIOUS_WEEK_MONDAY, 'stale'))
    getMock.mockResolvedValue(weekly(PREVIOUS_WEEK_MONDAY, 'stale'))

    const renderer = await render()
    getMock.mockClear()

    await act(async () => {
      signalWeeklyReflectionMayBeDue()
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40_000)
    })
    const callsWithinCeiling = getMock.mock.calls.length

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000)
    })

    expect(getMock.mock.calls.length).toBe(callsWithinCeiling)
    expect(callsWithinCeiling).toBeLessThanOrEqual(11)
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given the store already holds a weekly and the user is not premium, should not write it to the cache', async () => {
    setQueryData(WEEKLY_QUERY_KEY, weekly(RUNNING_WEEK_MONDAY, 'fresh'))

    const renderer = await render(false)

    expect(getMock).not.toHaveBeenCalled()
    expect(weeklyWriteMock).not.toHaveBeenCalled()
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given a free user, should never fetch the weekly reflection', async () => {
    const renderer = await render(false)

    await act(async () => {
      signalWeeklyReflectionMayBeDue()
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10_000)
    })

    expect(getMock).not.toHaveBeenCalled()
    await act(async () => {
      renderer.unmount()
    })
  })
})
