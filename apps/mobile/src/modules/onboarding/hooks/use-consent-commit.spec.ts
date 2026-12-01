import { describe, expect, it, vi, beforeEach } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useConsentCommit } from './use-consent-commit'
import { type ConsentToggleValues } from './use-consent-toggles'

const mocks = vi.hoisted(() => ({
  executionEnvironment: 'bare' as string,
  requestPermissionIfNeeded: vi.fn<() => Promise<'granted' | 'denied' | 'blocked'>>(),
  getPermissionState: vi.fn<() => Promise<{ granted: boolean; canAskAgain: boolean } | null>>(),
  updateNotifyPrefs: vi.fn(),
  scheduleAllNotifications: vi.fn(),
  markChoice: vi.fn(),
}))

vi.mock('../../../core/services/prefs/notify-invite', () => ({
  markNotifyChoiceMade: mocks.markChoice,
}))

vi.mock('expo-constants', () => ({
  default: {
    get executionEnvironment() {
      return mocks.executionEnvironment
    },
  },
  ExecutionEnvironment: { StoreClient: 'storeClient', Standalone: 'standalone', Bare: 'bare' },
}))

vi.mock('../../notifications', () => ({
  requestPermissionIfNeeded: mocks.requestPermissionIfNeeded,
  getPermissionState: mocks.getPermissionState,
  scheduleAllNotifications: mocks.scheduleAllNotifications,
  updateNotifyPrefs: mocks.updateNotifyPrefs,
}))

vi.mock('../../language', () => ({}))

const ALL_ON: ConsentToggleValues = {
  moonPhase: true,
  newInsight: true,
  dailyReminder: true,
}

const renderConsentCommit = (overrides: {
  toggleValues?: ConsentToggleValues
  master?: boolean
  hour?: number
  onBlocked?: () => void
  onContinue?: () => void
} = {}) => {
  const onBlocked = overrides.onBlocked ?? vi.fn()
  const onContinue = overrides.onContinue ?? vi.fn()
  let captured: ReturnType<typeof useConsentCommit> | undefined
  const Probe = () => {
    captured = useConsentCommit({
      toggleValues: overrides.toggleValues ?? ALL_ON,
      master: overrides.master ?? true,
      hour: overrides.hour ?? 20,
      t: ((id: string) => id) as never,
      onBlocked,
      onContinue,
    })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return {
    get result() {
      return captured!
    },
    onBlocked,
    onContinue,
  }
}

describe('[useConsentCommit]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.executionEnvironment = 'bare'
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: false })
    mocks.updateNotifyPrefs.mockResolvedValue(undefined)
    mocks.scheduleAllNotifications.mockResolvedValue(undefined)
    mocks.markChoice.mockResolvedValue(undefined)
  })

  it('Given every toggle is off, should skip the OS ask entirely and continue without writing anything', async () => {
    const hook = renderConsentCommit({ master: false })

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.requestPermissionIfNeeded).not.toHaveBeenCalled()
    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(mocks.markChoice).not.toHaveBeenCalled()
    expect(hook.onContinue).toHaveBeenCalledTimes(1)
    expect(hook.onBlocked).not.toHaveBeenCalled()
  })

  it('Given the Expo Go dev bypass, should continue without asking or writing', async () => {
    mocks.executionEnvironment = 'storeClient'
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.requestPermissionIfNeeded).not.toHaveBeenCalled()
    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(hook.onContinue).toHaveBeenCalledTimes(1)
  })

  it('Given Save and the OS granting, should write the choice marker', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('granted')
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.markChoice).toHaveBeenCalledTimes(1)
  })

  it('Given Save and the OS denying, should write the choice marker', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.markChoice).toHaveBeenCalledTimes(1)
  })

  it('Given the OS denies permission and will not ask again, should never persist a true it refused, and should signal blocked instead of continuing', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: false })
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
    expect(hook.onContinue).not.toHaveBeenCalled()
    expect(hook.onBlocked).toHaveBeenCalledTimes(1)
    expect(hook.result.requesting).toBe(false)
  })

  it('Given the OS denies permission but a first refusal still leaves room to ask again, should not treat it as terminal, and should neither signal blocked nor continue', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('denied')
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: true })
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(mocks.scheduleAllNotifications).not.toHaveBeenCalled()
    expect(hook.onBlocked).not.toHaveBeenCalled()
    expect(hook.onContinue).not.toHaveBeenCalled()
    expect(hook.result.requesting).toBe(false)
  })

  it('Given the OS reports blocked outright before ever asking, should also signal blocked without writing, and should not need a follow-up permission read', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('blocked')
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(hook.onBlocked).toHaveBeenCalledTimes(1)
    expect(mocks.getPermissionState).not.toHaveBeenCalled()
  })

  it('Given permission is granted, should derive master from the live toggle states and persist exactly those', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('granted')
    const toggleValues: ConsentToggleValues = {
      moonPhase: false,
      newInsight: false,
      dailyReminder: true,
    }
    const hook = renderConsentCommit({ toggleValues, master: true, hour: 7 })

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.updateNotifyPrefs).toHaveBeenCalledTimes(1)
    const updater = mocks.updateNotifyPrefs.mock.calls[0]![0] as (
      prev: Record<string, unknown>,
    ) => Record<string, unknown>
    const next = updater({ master: false, moonPhase: false, moonSign: false, newInsight: false, dailyReminder: false, dailyReminderHour: 20 })
    expect(next).toMatchObject({
      master: true,
      moonPhase: false,
      moonSign: false,
      newInsight: false,
      dailyReminder: true,
      dailyReminderHour: 7,
    })
    expect(hook.onContinue).toHaveBeenCalledTimes(1)
    expect(hook.onBlocked).not.toHaveBeenCalled()
  })

  it('Given permission is granted, should leave the stored moon-sign choice untouched and schedule none', async () => {
    mocks.requestPermissionIfNeeded.mockResolvedValue('granted')
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    const updater = mocks.updateNotifyPrefs.mock.calls[0]![0] as (
      prev: Record<string, unknown>,
    ) => Record<string, unknown>
    expect(updater({ moonSign: true })).toMatchObject({ moonSign: true })
    expect(updater({ moonSign: false })).toMatchObject({ moonSign: false })
    expect(mocks.scheduleAllNotifications.mock.calls[0]![1]).toMatchObject({ moonSign: false })
  })

  it('Given an unexpected error mid-request, should fail open and still continue', async () => {
    mocks.requestPermissionIfNeeded.mockRejectedValue(new Error('boom'))
    const hook = renderConsentCommit()

    await act(async () => {
      await hook.result.handleEnable()
    })

    expect(mocks.updateNotifyPrefs).not.toHaveBeenCalled()
    expect(hook.onContinue).toHaveBeenCalledTimes(1)
  })
})
