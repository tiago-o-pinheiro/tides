import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const mocks = vi.hoisted(() => ({
  setAuthed: vi.fn(),
  getAuthState: vi.fn((): { user: Models.User | null } => ({ user: null })),
  writeUserCache: vi.fn(),
}))

vi.mock('../../../core/services/auth', () => ({
  authStore: {
    setAuthed: mocks.setAuthed,
    getState: () => mocks.getAuthState(),
  },
  writeUserCache: mocks.writeUserCache,
}))

import { markOnboardedLocally } from './mark-onboarded-locally'

const makeUser = (onboardedAt: string | null): Models.User =>
  ({ id: 'u1', onboardedAt } as unknown as Models.User)

describe('[markOnboardedLocally]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('Given an unonboarded user, should flip the store AND write the user cache with a non-null timestamp', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser(null) })

    markOnboardedLocally()

    expect(mocks.setAuthed).toHaveBeenCalledTimes(1)
    const stored = mocks.setAuthed.mock.calls.at(-1)![0] as Models.User
    expect(stored.onboardedAt).not.toBeNull()
    expect(typeof stored.onboardedAt).toBe('string')

    expect(mocks.writeUserCache).toHaveBeenCalledTimes(1)
    expect(mocks.writeUserCache).toHaveBeenCalledWith(stored)
  })

  it('Given an already-onboarded user, should not touch the store or the cache', () => {
    mocks.getAuthState.mockReturnValue({ user: makeUser('2026-01-01T00:00:00.000Z') })

    markOnboardedLocally()

    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.writeUserCache).not.toHaveBeenCalled()
  })

  it('Given no authed user, should not throw and should not touch the store or the cache', () => {
    mocks.getAuthState.mockReturnValue({ user: null })

    expect(() => markOnboardedLocally()).not.toThrow()
    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.writeUserCache).not.toHaveBeenCalled()
  })
})
