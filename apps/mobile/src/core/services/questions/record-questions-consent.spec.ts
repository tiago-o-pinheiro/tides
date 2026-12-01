import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  post: vi.fn(),
  setQueryData: vi.fn(),
  userId: 'u1' as string | null,
}))

vi.mock('../auth', () => ({
  apiClient: { post: (...args: unknown[]) => mocks.post(...args) },
  authStore: { getState: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }) },
}))

vi.mock('@tides/react-kit', () => ({
  setQueryData: (...args: unknown[]) => mocks.setQueryData(...args),
}))

const { recordQuestionsConsent } = await import('./record-questions-consent')

const state: Models.QuestionsState = {
  holdsAnswers: false,
  answeredItemCount: 0,
  respondedAt: null,
  consentStanding: 'granted',
  consentDecidedAt: '2026-09-01T10:00:00.000Z',
  consentVersion: 'consent:2',
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.userId = 'u1'
  mocks.post.mockResolvedValue(state)
})

describe('[recordQuestionsConsent]', () => {
  it('Given a grant, should send the decision and the wording it was read under', async () => {
    await recordQuestionsConsent({ decision: 'granted', consentVersion: 'consent:2' })

    expect(mocks.post).toHaveBeenCalledWith('/questions/consent', {
      decision: 'granted',
      consentVersion: 'consent:2',
    })
  })

  it('Given a refusal, should send it too — a refusal is a recorded act, not a silence', async () => {
    await recordQuestionsConsent({ decision: 'refused', consentVersion: 'consent:2' })

    expect(mocks.post).toHaveBeenCalledWith('/questions/consent', {
      decision: 'refused',
      consentVersion: 'consent:2',
    })
  })

  it('Given the server answers, should seed the state the rest of the app reads', async () => {
    await recordQuestionsConsent({ decision: 'granted', consentVersion: 'consent:2' })

    expect(mocks.setQueryData).toHaveBeenCalledWith(['questions', 'state', 'u1'], state)
  })

  it('Given the request fails, should let the caller see it — the surface is the only one able to say it did not land', async () => {
    mocks.post.mockRejectedValue(new Error('offline'))

    await expect(
      recordQuestionsConsent({ decision: 'granted', consentVersion: 'consent:2' }),
    ).rejects.toThrow('offline')
    expect(mocks.setQueryData).not.toHaveBeenCalled()
  })
})
