import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  setAuthed: vi.fn(),
  writeUserCache: vi.fn(),
  getState: vi.fn(),
  markLegalNoticeAcknowledged: vi.fn(async () => {}),
  version: 'privacy:1.12|terms:1.7',
}))

vi.mock('../auth', () => ({
  apiClient: { post: mocks.post },
  authStore: { getState: mocks.getState, setAuthed: mocks.setAuthed },
  writeUserCache: mocks.writeUserCache,
}))

vi.mock('../prefs', () => ({
  markLegalNoticeAcknowledged: mocks.markLegalNoticeAcknowledged,
}))

vi.mock('../../constants/legal-notice', () => ({
  LEGAL_NOTICE_VERSION: mocks.version,
}))

import { recordTerms } from './record-terms'

describe('[recordTerms]', () => {
  beforeEach(() => {
    mocks.post.mockReset()
    mocks.setAuthed.mockClear()
    mocks.writeUserCache.mockClear()
    mocks.markLegalNoticeAcknowledged.mockClear()
    mocks.getState.mockReturnValue({ user: { id: 'user-1' } })
  })

  it('Given an accept, should post the decision with the current version', async () => {
    mocks.post.mockResolvedValue({ id: 'user-1' })

    await recordTerms('accepted')

    expect(mocks.post).toHaveBeenCalledWith('/me/terms', {
      decision: 'accepted',
      version: mocks.version,
    })
  })

  it('Given a decline, should post declined', async () => {
    mocks.post.mockResolvedValue({ id: 'user-1' })

    await recordTerms('declined')

    expect(mocks.post).toHaveBeenCalledWith('/me/terms', {
      decision: 'declined',
      version: mocks.version,
    })
  })

  it('Given the server accepts the decision, should adopt the returned user, cache it and mark the local acknowledgement', async () => {
    const returned = { id: 'user-1', termsAcceptedVersion: mocks.version }
    mocks.post.mockResolvedValue(returned)

    await recordTerms('accepted')

    expect(mocks.setAuthed).toHaveBeenCalledWith(returned)
    expect(mocks.writeUserCache).toHaveBeenCalledWith(returned)
    expect(mocks.markLegalNoticeAcknowledged).toHaveBeenCalledWith('user-1', mocks.version)
  })

  it('Given an onboarded session and a reply that still says onboardedAt null, should keep the onboarded value', async () => {
    const onboardedAt = '2026-10-25T09:00:00.000Z'
    mocks.getState.mockReturnValue({ user: { id: 'user-1', onboardedAt } })
    mocks.post.mockResolvedValue({ id: 'user-1', onboardedAt: null, termsAcceptedVersion: mocks.version })

    const adopted = await recordTerms('accepted')

    const kept = { id: 'user-1', onboardedAt, termsAcceptedVersion: mocks.version }
    expect(mocks.setAuthed).toHaveBeenCalledWith(kept)
    expect(mocks.writeUserCache).toHaveBeenCalledWith(kept)
    expect(adopted).toEqual(kept)
  })

  it('Given the post fails, should write nothing locally and rethrow', async () => {
    mocks.post.mockRejectedValue(new Error('offline'))

    await expect(recordTerms('accepted')).rejects.toThrow('offline')

    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.writeUserCache).not.toHaveBeenCalled()
    expect(mocks.markLegalNoticeAcknowledged).not.toHaveBeenCalled()
  })

  it('Given the person signed out while the post was in flight, should not resurrect the session', async () => {
    mocks.post.mockImplementation(async () => {
      mocks.getState.mockReturnValue({ user: null })
      return { id: 'user-1' }
    })

    await recordTerms('accepted')

    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.markLegalNoticeAcknowledged).not.toHaveBeenCalled()
  })
})
