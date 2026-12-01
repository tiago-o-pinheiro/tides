import { describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { useNotificationPermissionState } from './use-notification-permission-state'

const mocks = vi.hoisted(() => ({
  getPermissionState: vi.fn<() => Promise<{ granted: boolean; canAskAgain: boolean } | null>>(),
}))

vi.mock('../../notifications', () => ({
  getPermissionState: mocks.getPermissionState,
}))

const flush = async () => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

const renderPermissionState = async () => {
  let captured: ReturnType<typeof useNotificationPermissionState> | undefined
  const Probe = () => {
    captured = useNotificationPermissionState()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  await flush()
  return {
    get result() {
      return captured!
    },
  }
}

describe('[useNotificationPermissionState]', () => {
  it('Given a snapshot the phone will still ask for, should resolve askable', async () => {
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: true })
    const hook = await renderPermissionState()

    expect(hook.result.status).toBe('askable')
    expect(hook.result.blockedLive).toBe(false)
  })

  it('Given a snapshot already granted, should resolve granted', async () => {
    mocks.getPermissionState.mockResolvedValue({ granted: true, canAskAgain: true })
    const hook = await renderPermissionState()

    expect(hook.result.status).toBe('granted')
  })

  it('Given a snapshot the phone will not ask again for, should resolve blocked at mount', async () => {
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: false })
    const hook = await renderPermissionState()

    expect(hook.result.status).toBe('blocked')
    expect(hook.result.blockedLive).toBe(false)
  })

  it('Given markBlockedLive is called after a denied CTA press, should flip to blocked and flag it as live', async () => {
    mocks.getPermissionState.mockResolvedValue({ granted: false, canAskAgain: true })
    const hook = await renderPermissionState()

    act(() => {
      hook.result.markBlockedLive()
    })

    expect(hook.result.status).toBe('blocked')
    expect(hook.result.blockedLive).toBe(true)
  })
})
