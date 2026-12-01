import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { clearQueryStore, setQueryData } from '@tides/react-kit'

const getMock = vi.fn()
const captureMessageMock = vi.fn()
const currentWriteMock = vi.fn()
const platform = vi.hoisted(() => ({ carriesAstrology: true }))
const appState = vi.hoisted(() => ({
  listeners: new Set<(state: string) => void>(),
  currentState: 'active',
}))

vi.mock('react-native', () => ({
  AppState: {
    get currentState() {
      return appState.currentState
    },
    addEventListener: (_: string, listener: (state: string) => void) => {
      appState.listeners.add(listener)
      return { remove: () => appState.listeners.delete(listener) }
    },
  },
}))

vi.mock('react-native-reanimated', () => ({
  Easing: new Proxy({}, { get: () => () => ({}) }),
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => platform.carriesAstrology,
}))

vi.mock('@sentry/react-native', () => ({
  captureMessage: (...args: unknown[]) => captureMessageMock(...args),
}))

vi.mock('../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => getMock(...args) },
  useAuth: () => ({ user: { id: 'u1' } }),
}))

vi.mock('../../../core/services/cache', () => ({
  currentInsightCache: { write: (...args: unknown[]) => currentWriteMock(...args) },
  weeklyReflectionCache: { write: vi.fn() },
}))

vi.mock('../../language/language-context', () => ({
  useLanguageContext: () => ({ language: 'es' }),
}))

import { useCurrentInsight, useInsightPoller, useWeeklyReflection } from './use-insight-poller'
import { signalWeeklyReflectionMayBeDue } from './weekly-reflection-signal'

const dailyInsight = (
  moodEntryId: string,
  overrides: Partial<Models.InsightItem> = {},
): Models.InsightItem => ({
  id: `insight-${moodEntryId}`,
  userId: 'u1',
  moodEntryId,
  cadence: 'daily',
  source: 'canned',
  locale: 'es',
  title: 'Un pequeño desasosiego.',
  body: 'Algo se movió hoy sin pedir permiso.',
  createdAt: '2026-08-09T12:00:00.000Z',
  ...overrides,
})

const Probe = ({ moodEntryId }: { moodEntryId: string | null }) => {
  useInsightPoller(moodEntryId)
  return null
}

let observedCurrent: Models.InsightItem | null = null

const CurrentProbe = () => {
  observedCurrent = useCurrentInsight(true).insight
  return null
}

const render = async (moodEntryId: string | null): Promise<TestRenderer.ReactTestRenderer> => {
  let renderer!: TestRenderer.ReactTestRenderer
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, { moodEntryId }))
  })
  return renderer
}

const unmount = async (renderer: TestRenderer.ReactTestRenderer): Promise<void> => {
  await act(async () => {
    renderer.unmount()
  })
}

describe('[useInsightPoller]', () => {
  beforeEach(() => {
    platform.carriesAstrology = true
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 7, 9, 12, 0, 0))
    clearQueryStore()
    getMock.mockReset()
    captureMessageMock.mockReset()
    currentWriteMock.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given canned prose served because the AI provider failed, should raise the outage alert', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-outage'))

    const renderer = await render('entry-outage')

    expect(captureMessageMock).toHaveBeenCalledTimes(1)
    expect(captureMessageMock.mock.calls[0]?.[1]).toMatchObject({ level: 'error' })
    await unmount(renderer)
  })

  it('Given canned prose served only because the stored insight is in another language, should not raise the outage alert', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-substituted', { localeSubstituted: true }))

    const renderer = await render('entry-substituted')

    expect(captureMessageMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given an AI-composed insight, should not raise the outage alert', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-ai', { source: 'ai' }))

    const renderer = await render('entry-ai')

    expect(captureMessageMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given the same entry is observed again after a remount, should raise the outage alert only once', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-deduped'))

    const first = await render('entry-deduped')
    await unmount(first)
    const second = await render('entry-deduped')

    expect(captureMessageMock).toHaveBeenCalledTimes(1)
    await unmount(second)
  })

  it('Given a locale-substituted read precedes a genuine outage for the same entry, should still raise the alert for the outage', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-then-outage', { localeSubstituted: true }))

    const first = await render('entry-then-outage')
    expect(captureMessageMock).not.toHaveBeenCalled()
    await unmount(first)

    clearQueryStore()
    getMock.mockResolvedValue(dailyInsight('entry-then-outage'))
    const second = await render('entry-then-outage')

    expect(captureMessageMock).toHaveBeenCalledTimes(1)
    await unmount(second)
  })
})

describe('[useCurrentInsight] platform without astrology', () => {
  it('Given a weekly current insight, should return it', async () => {
    platform.carriesAstrology = false
    clearQueryStore()
    currentWriteMock.mockReset()
    getMock.mockReset()
    const weeklyItem = dailyInsight('weekly', { cadence: 'weekly', moodEntryId: null })
    getMock.mockResolvedValue(weeklyItem)
    setQueryData(['insight', 'current', 'u1', 'es'], weeklyItem)

    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(CurrentProbe))
    })

    expect(observedCurrent?.cadence).toBe('weekly')
    await unmount(renderer)
  })
})

const settledSeen: boolean[] = []

const SettledProbe = ({ moodEntryId }: { moodEntryId: string | null }) => {
  settledSeen.push(useInsightPoller(moodEntryId).settled)
  return null
}

describe('[useInsightPoller] settled', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    clearQueryStore()
    getMock.mockReset()
    settledSeen.length = 0
    appState.listeners.clear()
    appState.currentState = 'active'
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const mount = async (moodEntryId: string | null) => {
    await act(async () => {
      TestRenderer.create(createElement(SettledProbe, { moodEntryId }))
    })
  }

  it('Given no entry to ask about, should be settled at once', async () => {
    await mount(null)

    expect(settledSeen.at(0)).toBe(true)
  })

  it('Given the first fetch is still out, should not be settled', async () => {
    getMock.mockReturnValue(new Promise(() => {}))
    await mount('entry-slow')

    expect(settledSeen.at(-1)).toBe(false)
  })

  it('Given the first fetch answers with a reading, should be settled', async () => {
    getMock.mockResolvedValue(dailyInsight('entry-read', { source: 'ai' }))
    await mount('entry-read')

    expect(settledSeen.at(-1)).toBe(true)
  })

  it('Given the first fetch answers with nothing, should be settled', async () => {
    getMock.mockResolvedValue(null)
    await mount('entry-none')

    expect(settledSeen.at(-1)).toBe(true)
  })

  it('Given the first fetch fails, should be settled', async () => {
    getMock.mockRejectedValue(new Error('offline'))
    await mount('entry-failed')

    expect(settledSeen.at(-1)).toBe(true)
  })
})

describe('[useInsightPoller] slow failures', () => {
  const REQUEST_TIMEOUT_MS = 15_000
  let inFlight = 0
  let mostInFlight = 0

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 2, 12, 0, 0))
    clearQueryStore()
    getMock.mockReset()
    settledSeen.length = 0
    inFlight = 0
    mostInFlight = 0
    appState.listeners.clear()
    appState.currentState = 'active'
    getMock.mockImplementation(() => {
      inFlight += 1
      mostInFlight = Math.max(mostInFlight, inFlight)
      return new Promise((_resolve, reject) =>
        setTimeout(() => {
          inFlight -= 1
          reject(new Error('timeout'))
        }, REQUEST_TIMEOUT_MS),
      )
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const mount = async (moodEntryId: string) => {
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(SettledProbe, { moodEntryId }))
    })
    return renderer
  }

  const advance = async (ms: number): Promise<void> => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })
  }

  it('Given every request timing out after 15 s, should keep one request in flight and settle on the first failure for good', async () => {
    const renderer = await mount('entry-timeouts')
    await advance(REQUEST_TIMEOUT_MS - 1)
    expect(settledSeen.at(-1)).toBe(false)

    await advance(1)
    expect(settledSeen.at(-1)).toBe(true)
    const firstSettled = settledSeen.length - 1

    for (let second = 0; second < 105; second += 1) await advance(1_000)

    expect(settledSeen.slice(firstSettled).every(Boolean)).toBe(true)
    expect(mostInFlight).toBe(1)
    await unmount(renderer)
  })

  it('Given slow failures, should still stop asking at the 120 s ceiling', async () => {
    const renderer = await mount('entry-timeouts-ceiling')
    for (let second = 0; second < 150; second += 1) await advance(1_000)
    getMock.mockClear()

    await advance(60_000)

    expect(getMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })
})

describe('[useInsightPoller] waiting for a slow reading', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 2, 12, 0, 0))
    clearQueryStore()
    getMock.mockReset()
    getMock.mockResolvedValue(null)
    appState.listeners.clear()
    appState.currentState = 'active'
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const advance = async (ms: number): Promise<void> => {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(ms)
    })
  }

  it('Given no reading yet, should ask every 2 s for 30 s and every 5 s after that', async () => {
    const renderer = await render('slow-1')
    getMock.mockClear()

    await advance(30_000)
    expect(getMock).toHaveBeenCalledTimes(15)

    getMock.mockClear()
    await advance(30_000)
    expect(getMock).toHaveBeenCalledTimes(6)
    await unmount(renderer)
  })

  it('Given the 120 s ceiling passed, should stop asking', async () => {
    const renderer = await render('slow-2')
    await advance(121_000)
    getMock.mockClear()

    await advance(60_000)
    expect(getMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given polling stopped at the ceiling and the app returns to the foreground, should ask once and poll again', async () => {
    const renderer = await render('slow-3')
    await advance(121_000)
    getMock.mockClear()

    await act(async () => {
      for (const listener of appState.listeners) listener('active')
    })
    expect(getMock).toHaveBeenCalledTimes(1)

    await advance(2_000)
    expect(getMock).toHaveBeenCalledTimes(2)
    await unmount(renderer)
  })

  it('Given the app goes to the background, should stop asking until it returns, then ask once and resume the schedule', async () => {
    const renderer = await render('slow-4')
    getMock.mockClear()

    await act(async () => {
      for (const listener of appState.listeners) listener('background')
    })
    await advance(60_000)
    expect(getMock).not.toHaveBeenCalled()

    await act(async () => {
      for (const listener of appState.listeners) listener('active')
    })
    expect(getMock).toHaveBeenCalledTimes(1)

    await advance(2_000)
    expect(getMock).toHaveBeenCalledTimes(2)
    await advance(2_000)
    expect(getMock).toHaveBeenCalledTimes(3)
    await unmount(renderer)
  })

  it('Given the app goes inactive, should stop asking', async () => {
    const renderer = await render('slow-4b')
    getMock.mockClear()

    await act(async () => {
      for (const listener of appState.listeners) listener('inactive')
    })
    await advance(30_000)
    expect(getMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given the reading already arrived, should not ask again when the app returns', async () => {
    getMock.mockResolvedValue(dailyInsight('slow-5'))
    const renderer = await render('slow-5')
    getMock.mockClear()

    await act(async () => {
      for (const listener of appState.listeners) listener('active')
    })
    expect(getMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given no entry yet, should listen to the app state without asking', async () => {
    const renderer = await render(null)
    expect(appState.listeners.size).toBeGreaterThan(0)
    expect(getMock).not.toHaveBeenCalled()
    await unmount(renderer)
  })

  it('Given no entry, the app goes to the background and an entry id arrives, should not ask until the app is active, then ask once and resume', async () => {
    const renderer = await render(null)
    await act(async () => {
      appState.currentState = 'background'
      for (const listener of appState.listeners) listener('background')
    })
    await act(async () => {
      renderer.update(createElement(Probe, { moodEntryId: 'late-1' }))
    })
    await advance(60_000)
    expect(getMock).not.toHaveBeenCalled()

    await act(async () => {
      appState.currentState = 'active'
      for (const listener of appState.listeners) listener('active')
    })
    expect(getMock).toHaveBeenCalledTimes(1)

    await advance(2_000)
    expect(getMock).toHaveBeenCalledTimes(2)
    await unmount(renderer)
  })
})

const WeeklyProbe = () => {
  useWeeklyReflection(true)
  return null
}

describe('[useWeeklyReflection] background polling', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 2, 12, 0, 0))
    clearQueryStore()
    getMock.mockReset()
    getMock.mockResolvedValue(null)
    appState.listeners.clear()
    appState.currentState = 'active'
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('Given the app is backgrounded while the weekly may be due, should not ask until the app is active, then resume', async () => {
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(WeeklyProbe))
    })
    await act(async () => {
      appState.currentState = 'background'
      for (const listener of appState.listeners) listener('background')
    })
    getMock.mockClear()
    await act(async () => {
      signalWeeklyReflectionMayBeDue()
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_000)
    })
    expect(getMock).not.toHaveBeenCalled()

    await act(async () => {
      appState.currentState = 'active'
      for (const listener of appState.listeners) listener('active')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3_000)
    })
    expect(getMock).toHaveBeenCalledTimes(1)
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given the weekly hook mounts while the app is backgrounded, should not ask until the app is active, then ask once', async () => {
    appState.currentState = 'background'
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(WeeklyProbe))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000)
    })
    expect(getMock).not.toHaveBeenCalled()

    await act(async () => {
      appState.currentState = 'active'
      for (const listener of appState.listeners) listener('active')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000)
    })
    expect(getMock).toHaveBeenCalledTimes(1)
    await act(async () => {
      renderer.unmount()
    })
  })

  it('Given the polling window expired while backgrounded after a weekly-due signal, should ask exactly once on return', async () => {
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(WeeklyProbe))
    })
    await act(async () => {
      appState.currentState = 'background'
      for (const listener of appState.listeners) listener('background')
    })
    getMock.mockClear()
    await act(async () => {
      signalWeeklyReflectionMayBeDue()
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(35_000)
    })
    expect(getMock).not.toHaveBeenCalled()

    await act(async () => {
      appState.currentState = 'active'
      for (const listener of appState.listeners) listener('active')
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1_000)
    })
    expect(getMock).toHaveBeenCalledTimes(1)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(6_000)
    })
    expect(getMock).toHaveBeenCalledTimes(1)
    await act(async () => {
      renderer.unmount()
    })
  })
})
