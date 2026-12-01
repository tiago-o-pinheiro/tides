import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  enqueueOnboardedPatch: vi.fn(),
  markOnboardedLocally: vi.fn(),
  syncOutbox: vi.fn().mockResolvedValue(undefined),
  markNotifyInviteEligible: vi.fn().mockResolvedValue(undefined),
  fresh: { current: true },
  user: { current: { id: 'user-1', onboardedAt: null } as { id: string; onboardedAt: string | null } | null },
}))

vi.mock('../../../core/services/prefs', () => ({
  markNotifyInviteEligible: mocks.markNotifyInviteEligible,
}))
vi.mock('../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: mocks.user.current, profileFresh: mocks.fresh.current }) },
}))
vi.mock('./onboarded-patch-outbox', () => ({
  enqueueOnboardedPatch: mocks.enqueueOnboardedPatch,
}))
vi.mock('./mark-onboarded-locally', () => ({
  markOnboardedLocally: mocks.markOnboardedLocally,
}))
vi.mock('../../../core/services/outbox', () => ({ syncOutbox: mocks.syncOutbox }))

import { completeFirstOpen } from './first-entry-handoff'

describe('[first-entry-handoff]', () => {
  beforeEach(() => {
    Object.values(mocks).forEach((mock) => {
      if ('mockClear' in mock) mock.mockClear()
    })
    mocks.user.current = { id: 'user-1', onboardedAt: null }
    mocks.fresh.current = true
  })

  it('Given an unlatched user, completeFirstOpen should mark eligibility before queueing the patch and flipping the latch', async () => {
    completeFirstOpen()
    await vi.waitFor(() => expect(mocks.markOnboardedLocally).toHaveBeenCalledOnce())

    expect(mocks.markNotifyInviteEligible).toHaveBeenCalledWith('user-1')
    expect(mocks.markNotifyInviteEligible.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.enqueueOnboardedPatch.mock.invocationCallOrder[0]!,
    )
    expect(mocks.enqueueOnboardedPatch.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.markOnboardedLocally.mock.invocationCallOrder[0]!,
    )
    expect(mocks.syncOutbox).toHaveBeenCalledOnce()
  })

  it('Given a latched user, completeFirstOpen should never mark eligibility', () => {
    mocks.user.current = { id: 'user-1', onboardedAt: '2026-08-01T00:00:00.000Z' }

    completeFirstOpen()

    expect(mocks.markNotifyInviteEligible).not.toHaveBeenCalled()
    expect(mocks.enqueueOnboardedPatch).not.toHaveBeenCalled()
    expect(mocks.markOnboardedLocally).not.toHaveBeenCalled()
  })

  it('Given the user record is not server-fresh, completeFirstOpen should never mark eligibility', () => {
    mocks.fresh.current = false

    completeFirstOpen()

    expect(mocks.markNotifyInviteEligible).not.toHaveBeenCalled()
    expect(mocks.markOnboardedLocally).not.toHaveBeenCalled()
  })

  it('Given no user, completeFirstOpen should do nothing', () => {
    mocks.user.current = null

    completeFirstOpen()

    expect(mocks.markNotifyInviteEligible).not.toHaveBeenCalled()
  })
})
