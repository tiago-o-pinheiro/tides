import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  available: vi.fn<() => Promise<boolean>>(async () => true),
  authorization: vi.fn<() => Promise<'authorized' | 'denied' | 'notDetermined'>>(
    async () => 'authorized',
  ),
  intent: vi.fn<() => Promise<boolean>>(async () => false),
  markHeld: vi.fn<() => Promise<void>>(async () => undefined),
  write: vi.fn<(enabled: boolean) => Promise<boolean>>(async (enabled) => enabled),
  set: vi.fn<(enable: boolean) => Promise<{ enabled: boolean; failed: boolean }>>(),
  appStateListener: null as ((state: string) => void) | null,
}))

vi.mock('react-native', () => ({
  AppState: {
    addEventListener: (_event: string, listener: (state: string) => void) => {
      mocks.appStateListener = listener
      return { remove: vi.fn() }
    },
  },
}))
vi.mock('../apple-health-availability', () => ({ isAppleHealthAvailable: mocks.available }))
vi.mock('../healthkit-adapter', () => ({ stateOfMindWriteStatus: mocks.authorization }))
vi.mock('../apple-health-pref', () => ({
  readAppleHealthEnabled: mocks.intent,
  markAppleHealthWriteHeld: mocks.markHeld,
  writeAppleHealthEnabled: mocks.write,
}))
vi.mock('../set-apple-health-enabled', () => ({ setAppleHealthEnabled: mocks.set }))

import { useAppleHealth } from './use-apple-health'

type Api = ReturnType<typeof useAppleHealth>

const mount = async () => {
  const latest: { current: Api | null } = { current: null }
  const Probe = () => {
    latest.current = useAppleHealth()
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  return latest as { current: Api }
}

describe('[useAppleHealth]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.available.mockResolvedValue(true)
    mocks.authorization.mockResolvedValue('authorized')
    mocks.intent.mockResolvedValue(false)
    mocks.set.mockResolvedValue({ enabled: true, failed: false })
  })

  it('Given Health is unavailable, should report unavailable', async () => {
    mocks.available.mockResolvedValue(false)

    expect((await mount()).current.status).toBe('unavailable')
  })

  it('Given a fresh install, should report off', async () => {
    expect((await mount()).current.status).toBe('off')
  })

  it('Given the intent is on and access is granted, should report on', async () => {
    mocks.intent.mockResolvedValue(true)

    expect((await mount()).current.status).toBe('on')
  })

  it('Given the intent is on but iOS reports access revoked, should report denied and clear the intent', async () => {
    mocks.intent.mockResolvedValue(true)
    mocks.authorization.mockResolvedValue('denied')

    expect((await mount()).current.status).toBe('denied')
    expect(mocks.write).toHaveBeenCalledWith(false)
  })

  it('Given the intent is on but access was never determined, should report off, not on', async () => {
    mocks.intent.mockResolvedValue(true)
    mocks.authorization.mockResolvedValue('notDetermined')

    expect((await mount()).current.status).toBe('off')
  })

  it('Given access granted but no intent, should never switch itself on', async () => {
    const hook = await mount()

    expect(hook.current.status).toBe('off')
    expect(mocks.write).not.toHaveBeenCalledWith(true)
  })

  it('Given the app returns to the foreground after access was revoked, should re-read and show denied', async () => {
    mocks.intent.mockResolvedValue(true)
    const hook = await mount()
    expect(hook.current.status).toBe('on')

    mocks.authorization.mockResolvedValue('denied')
    await act(async () => {
      mocks.appStateListener?.('active')
    })

    expect(hook.current.status).toBe('denied')
  })

  it('Given a toggle on that the OS refuses, should snap back to denied', async () => {
    mocks.authorization.mockResolvedValue('denied')
    mocks.set.mockResolvedValue({ enabled: false, failed: false })
    const hook = await mount()

    let outcome: string | undefined
    await act(async () => {
      outcome = await hook.current.toggle(true)
    })

    expect(outcome).toBe('denied')
    expect(hook.current.status).toBe('denied')
  })

  it('Given a toggle on that the OS grants, should report on', async () => {
    const hook = await mount()
    mocks.intent.mockResolvedValue(true)

    let outcome: string | undefined
    await act(async () => {
      outcome = await hook.current.toggle(true)
    })

    expect(outcome).toBe('on')
    expect(hook.current.status).toBe('on')
  })

  it('Given the request fails, should report failed', async () => {
    mocks.set.mockResolvedValue({ enabled: false, failed: true })
    const hook = await mount()

    let outcome: string | undefined
    await act(async () => {
      outcome = await hook.current.toggle(true)
    })

    expect(outcome).toBe('failed')
  })
})
