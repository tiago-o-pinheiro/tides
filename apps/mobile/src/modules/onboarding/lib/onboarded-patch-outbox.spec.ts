import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  getAuthState: vi.fn((): { user: Models.User | null } => ({ user: null })),
  enqueue: vi.fn(),
  dequeue: vi.fn(),
  all: vi.fn((): { id: string; userId: string }[] => []),
}))

vi.mock('../../../core/services/auth', () => ({
  authStore: {
    getState: () => mocks.getAuthState(),
  },
}))

vi.mock('../../../core/services/outbox', () => ({
  outboxStore: {
    enqueue: mocks.enqueue,
    dequeue: mocks.dequeue,
    all: mocks.all,
  },
  ONBOARDING_COMPLETION_OUTBOX_ID: 'onboarding-complete',
}))

import { enqueueOnboardedPatch } from './onboarded-patch-outbox'

const makeUser = (onboardedAt: string | null): Models.User =>
  ({ id: 'u1', onboardedAt } as unknown as Models.User)

describe('[enqueueOnboardedPatch]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.all.mockReturnValue([])
  })

  it('Given an unonboarded user, should enqueue a profile-patch carrying the onboardedAt sentinel', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser(null) })

    enqueueOnboardedPatch()

    expect(mocks.enqueue).toHaveBeenCalledTimes(1)
    const item = mocks.enqueue.mock.calls[0]![0] as {
      kind: string
      payload: unknown
      userId: string
      id: string
    }
    expect(item.kind).toBe('profile-patch')
    expect(item.payload).toEqual({ onboardedAt: true })
    expect(item.userId).toBe('u1')
    expect(typeof item.id).toBe('string')
  })

  it('Given an already-onboarded user, should not enqueue', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser('2026-01-01T00:00:00.000Z') })

    enqueueOnboardedPatch()

    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('Given no authed user, should not throw and should not enqueue', () => {
    mocks.getAuthState.mockReturnValue({ user: null })

    expect(() => enqueueOnboardedPatch()).not.toThrow()
    expect(mocks.enqueue).not.toHaveBeenCalled()
  })

  it('Given settle and continue both request the patch, should retain one item', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser(null) })
    enqueueOnboardedPatch()
    const queued = mocks.enqueue.mock.calls[0]![0] as { id: string; userId: string }
    mocks.all.mockReturnValue([queued])

    enqueueOnboardedPatch()

    expect(mocks.enqueue).toHaveBeenCalledOnce()
    expect(queued.id).toBe('onboarding-complete')
  })

  it('Given another account has a stale completion item, should still queue for the current user', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser(null) })
    mocks.all.mockReturnValue([{ id: 'onboarding-complete', userId: 'other' }])
    enqueueOnboardedPatch()

    expect(mocks.enqueue).toHaveBeenCalledOnce()
    expect(mocks.dequeue).toHaveBeenCalledWith('onboarding-complete')
  })
})
