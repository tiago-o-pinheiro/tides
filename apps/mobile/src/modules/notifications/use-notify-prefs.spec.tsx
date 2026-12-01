import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useNotifyPrefs, type UseNotifyPrefsResult } from './use-notify-prefs'
import type { NotifyPrefs } from './notify-prefs.types'

const mocks = vi.hoisted(() => ({
  addEventListener: vi.fn(),
  defaultPrefs: {
    master: false,
    moonPhase: false,
    moonSign: false,
    newInsight: false,
    dailyReminder: false,
    dailyReminderHour: 20,
    lastFiredAt: null,
    firedThisWeek: 0,
    weekResetAt: null,
    dailyReminderFiredAt: null,
    seenInsightIds: [],
  },
  getNotifyPrefs: vi.fn<() => Promise<NotifyPrefs>>(),
  updateNotifyPrefs: vi.fn<(updater: (prev: NotifyPrefs) => NotifyPrefs) => Promise<NotifyPrefs>>(),
  getPermissionState: vi.fn<() => Promise<{ granted: boolean; canAskAgain: boolean } | null>>(),
  requestPermissionIfNeeded: vi.fn<() => Promise<'granted' | 'denied' | 'blocked'>>(),
}))

const DEFAULT_NOTIFY_PREFS = mocks.defaultPrefs as NotifyPrefs

vi.mock('react-native', () => ({
  AppState: { addEventListener: mocks.addEventListener },
}))

vi.mock('./notify-prefs', () => ({
  DEFAULT_NOTIFY_PREFS: mocks.defaultPrefs,
  getNotifyPrefs: mocks.getNotifyPrefs,
  updateNotifyPrefs: mocks.updateNotifyPrefs,
}))

vi.mock('./notify-scheduler', () => ({
  getPermissionState: mocks.getPermissionState,
  requestPermissionIfNeeded: mocks.requestPermissionIfNeeded,
}))

const flushMicrotasks = async (turns = 8): Promise<void> => {
  for (let i = 0; i < turns; i += 1) {
    await Promise.resolve()
  }
}

const createDeferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const captureChangeHandler = (): ((status: string) => void) => {
  const call = mocks.addEventListener.mock.calls.find(([event]) => event === 'change')
  if (!call) throw new Error('AppState change listener was never registered')
  return call[1] as (status: string) => void
}

describe('[useNotifyPrefs]', () => {
  let renders: UseNotifyPrefsResult[]
  let mountedRenderer: TestRenderer.ReactTestRenderer | null

  const Harness = () => {
    const result = useNotifyPrefs()
    renders.push(result)
    return null
  }

  const mountHarness = async () => {
    let renderer: TestRenderer.ReactTestRenderer
    await act(async () => {
      renderer = TestRenderer.create(createElement(Harness))
      await flushMicrotasks()
    })
    mountedRenderer = renderer!
    return renderer!
  }

  afterEach(() => {
    mountedRenderer?.unmount()
    mountedRenderer = null
  })

  beforeEach(() => {
    vi.clearAllMocks()
    renders = []
    mountedRenderer = null
    mocks.addEventListener.mockImplementation(() => ({ remove: vi.fn() }))
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS })
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: true })
  })

  it('Given an update, should show the optimistic value synchronously before the disk write resolves', async () => {
    await mountHarness()
    const deferred = createDeferred<NotifyPrefs>()
    mocks.updateNotifyPrefs.mockReturnValueOnce(deferred.promise)
    const latest = renders[renders.length - 1]!

    act(() => {
      void latest.update((prev) => ({ ...prev, master: true }))
    })

    expect(renders[renders.length - 1]!.prefs.master).toBe(true)
    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)

    await act(async () => {
      deferred.resolve({ ...DEFAULT_NOTIFY_PREFS, master: true })
      await flushMicrotasks()
    })
  })

  it('Given no concurrent write lands between the optimistic snapshot and the persistence turn, should invoke the caller-supplied updater only once (FIX7 item 5)', async () => {
    await mountHarness()
    const updaterSpy = vi.fn((prev: NotifyPrefs) => ({ ...prev, master: true }))
    mocks.updateNotifyPrefs.mockImplementationOnce(async (applied) => applied({
      ...DEFAULT_NOTIFY_PREFS,
    }))

    await act(async () => {
      await renders[renders.length - 1]!.update(updaterSpy)
    })

    expect(updaterSpy).toHaveBeenCalledTimes(1)
  })

  it('Given a concurrent write landed between the optimistic snapshot and the persistence turn, should recompute against the fresh value rather than overwrite it', async () => {
    await mountHarness()
    const updaterSpy = vi.fn((prev: NotifyPrefs) => ({ ...prev, master: true }))
    mocks.updateNotifyPrefs.mockImplementationOnce(async (applied) => applied({
      ...DEFAULT_NOTIFY_PREFS,
      moonSign: true,
    }))

    await act(async () => {
      await renders[renders.length - 1]!.update(updaterSpy)
    })

    expect(updaterSpy).toHaveBeenCalledTimes(2)
    expect(renders[renders.length - 1]!.prefs.moonSign).toBe(true)
    expect(renders[renders.length - 1]!.prefs.master).toBe(true)
  })

  it('Given the disk write resolves with a value that differs from the optimistic guess, should land the reconciled value', async () => {
    await mountHarness()
    mocks.updateNotifyPrefs.mockResolvedValueOnce({
      ...DEFAULT_NOTIFY_PREFS,
      master: true,
      moonSign: true,
    })
    const latest = renders[renders.length - 1]!

    await act(async () => {
      await latest.update((prev) => ({ ...prev, master: true }))
    })

    expect(renders[renders.length - 1]!.prefs.moonSign).toBe(true)
  })

  it('Given the disk write rejects, should revert the optimistic value to what disk actually holds', async () => {
    await mountHarness()
    mocks.updateNotifyPrefs.mockRejectedValueOnce(new Error('boom'))
    const latest = renders[renders.length - 1]!

    await act(async () => {
      await latest.update((prev) => ({ ...prev, master: true })).catch(() => {})
    })

    expect(renders[renders.length - 1]!.prefs.master).toBe(false)
  })

  it('Given a foreground sync where nothing changed on disk, should not cause a re-render', async () => {
    await mountHarness()
    const renderCountAfterMount = renders.length
    const handleChange = captureChangeHandler()

    await act(async () => {
      handleChange('active')
      await flushMicrotasks()
    })

    expect(renders.length).toBe(renderCountAfterMount)
  })

  it('Given a foreground sync where the disk prefs actually changed, should re-render with the new value', async () => {
    await mountHarness()
    const renderCountAfterMount = renders.length
    mocks.getNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, master: true })
    const handleChange = captureChangeHandler()

    await act(async () => {
      handleChange('active')
      await flushMicrotasks()
    })

    expect(renders.length).toBeGreaterThan(renderCountAfterMount)
    expect(renders[renders.length - 1]!.prefs.master).toBe(true)
  })

  it('Given the OS denies the request, should silently flip master off and refresh permission', async () => {
    await mountHarness()
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
    mocks.updateNotifyPrefs.mockResolvedValue({ ...DEFAULT_NOTIFY_PREFS, master: false })
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: false })

    await act(async () => {
      await renders[renders.length - 1]!.requestPermission()
    })

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
    const appliedUpdater = mocks.updateNotifyPrefs.mock.calls[0]![0]
    expect(appliedUpdater({ ...DEFAULT_NOTIFY_PREFS, master: true }).master).toBe(false)
    expect(renders[renders.length - 1]!.permission).toBe('blocked')
  })

  it('Given the OS reports blocked, should refresh permission state without touching the master pref', async () => {
    await mountHarness()
    mocks.requestPermissionIfNeeded.mockResolvedValue('blocked')
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: false })

    await act(async () => {
      await renders[renders.length - 1]!.requestPermission()
    })

    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(renders[renders.length - 1]!.permission).toBe('blocked')
  })

  it('Given the module is unavailable, should surface permission as unknown rather than blocked', async () => {
    mocks.getPermissionState.mockResolvedValue(null)
    await mountHarness()

    expect(renders[renders.length - 1]!.permission).toBe('unknown')
    expect(renders[renders.length - 1]!.permissionGranted).toBe(false)
  })
})
