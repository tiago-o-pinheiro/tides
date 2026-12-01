import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  read: vi.fn<(userId: string) => Promise<boolean>>(),
  mark: vi.fn<(userId: string) => Promise<void>>(),
}))

vi.mock('../../../../../../core/services/prefs/awareness-invite', () => ({
  readAwarenessInviteDismissed: mocks.read,
  markAwarenessInviteDismissed: mocks.mark,
}))

import { useInviteDismissed } from './use-invite-dismissed'

const mount = async (userId: string) => {
  let current: ReturnType<typeof useInviteDismissed> | null = null
  const Probe = () => {
    current = useInviteDismissed(userId)
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  return () => current as unknown as ReturnType<typeof useInviteDismissed>
}

describe('[useInviteDismissed]', () => {
  beforeEach(() => {
    mocks.read.mockReset()
    mocks.mark.mockReset()
    mocks.mark.mockResolvedValue(undefined)
  })

  it('Given a first-timer, should read not dismissed once the flag is read', async () => {
    mocks.read.mockResolvedValue(false)

    const result = await mount('u1')

    expect(mocks.read).toHaveBeenCalledWith('u1')
    expect(result().isDismissed).toBe(false)
  })

  it('Given a stored dismissal, should read dismissed', async () => {
    mocks.read.mockResolvedValue(true)

    const result = await mount('u1')

    expect(result().isDismissed).toBe(true)
  })

  it('Given the flag is still being read, should read dismissed so the door never flashes', async () => {
    mocks.read.mockReturnValue(new Promise(() => {}))

    const result = await mount('u1')

    expect(result().isDismissed).toBe(true)
  })

  it('Given Ahora no, should hide at once and mark the flag for that user', async () => {
    mocks.read.mockResolvedValue(false)
    const result = await mount('u1')

    await act(async () => result().dismiss())

    expect(result().isDismissed).toBe(true)
    expect(mocks.mark).toHaveBeenCalledWith('u1')
  })
})
