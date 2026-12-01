import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

vi.stubGlobal('__DEV__', false)

const callOrder: string[] = []

const mocks = vi.hoisted(() => ({
  clearQueryStore: vi.fn(),
  clearTodayEntryCache: vi.fn(),
  setTokens: vi.fn(async () => {}),
  setAuthed: vi.fn(),
  setProfileFresh: vi.fn(),
  writeUserCache: vi.fn(),
  clearPendingEmailConfirmation: vi.fn(async () => {}),
  invalidateSession: vi.fn(),
}))

vi.mock('@tides/react-kit', () => ({ clearQueryStore: mocks.clearQueryStore }))

vi.mock('../../../modules/tides/hooks/use-today-entry-cache', () => ({
  clearTodayEntryCache: mocks.clearTodayEntryCache,
}))

vi.mock('./auth-store', () => ({
  authStore: {
    setAuthed: mocks.setAuthed,
    setProfileFresh: mocks.setProfileFresh,
    invalidateSession: mocks.invalidateSession,
  },
}))

vi.mock('./token-storage', () => ({ setTokens: mocks.setTokens }))

vi.mock('./user-cache', () => ({ writeUserCache: mocks.writeUserCache }))

vi.mock('../prefs/pending-email-confirmation', () => ({
  clearPendingEmailConfirmation: mocks.clearPendingEmailConfirmation,
}))

import { adoptSession } from './adopt-session'

const SESSION = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  user: { id: 'user-1' },
} as unknown as Models.AuthSession

describe('[adoptSession]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    callOrder.length = 0
    mocks.invalidateSession.mockImplementation(() => {
      callOrder.push('invalidateSession')
    })
    mocks.setTokens.mockImplementation(async () => {
      callOrder.push('setTokens')
    })
    mocks.clearQueryStore.mockImplementation(() => {
      callOrder.push('clearQueryStore')
    })
    mocks.clearTodayEntryCache.mockImplementation(() => {
      callOrder.push('clearTodayEntryCache')
    })
    mocks.setAuthed.mockImplementation(() => {
      callOrder.push('setAuthed')
    })
    mocks.clearPendingEmailConfirmation.mockImplementation(async () => {
      callOrder.push('clearPendingEmailConfirmation')
    })
  })

  it('Given a fresh session, should store its tokens and render the user authed', async () => {
    const result = await adoptSession(SESSION)

    expect(mocks.setTokens).toHaveBeenCalledWith({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
    })
    expect(mocks.setAuthed).toHaveBeenCalledWith(SESSION.user)
    expect(mocks.setProfileFresh).toHaveBeenCalledWith(true)
    expect(mocks.writeUserCache).toHaveBeenCalledWith(SESSION.user)
    expect(result).toBe(SESSION)
  })

  it("Given a previous account's caches are still warm, should drop them before the new user is authed", async () => {
    await adoptSession(SESSION)

    expect(callOrder).toEqual([
      'invalidateSession',
      'setTokens',
      'clearQueryStore',
      'clearTodayEntryCache',
      'clearPendingEmailConfirmation',
      'setAuthed',
    ])
  })

  it('Given token storage is pending, should already have cancelled the previous session', async () => {
    let finishTokens!: () => void
    mocks.setTokens.mockReturnValueOnce(new Promise<void>((resolve) => {
      finishTokens = resolve
    }))

    const adopting = adoptSession(SESSION)

    expect(mocks.invalidateSession).toHaveBeenCalledOnce()
    expect(mocks.setAuthed).not.toHaveBeenCalled()

    finishTokens()
    await adopting
  })

  it('Given any provider signs the user in, should retire an unfinished email confirmation rather than leave it to greet the next session', async () => {
    await adoptSession(SESSION)

    expect(mocks.clearPendingEmailConfirmation).toHaveBeenCalledTimes(1)
  })
})
