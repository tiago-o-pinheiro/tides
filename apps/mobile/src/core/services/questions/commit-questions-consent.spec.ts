import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  recordQuestionsConsent: vi.fn(),
}))

vi.mock('./record-questions-consent', () => ({
  recordQuestionsConsent: mocks.recordQuestionsConsent,
}))

import { QUESTION_CONSENT_VERSION } from '../../constants/questions-versions'
import { commitQuestionsConsent } from './commit-questions-consent'

describe('[commitQuestionsConsent]', () => {
  beforeEach(() => {
    mocks.recordQuestionsConsent.mockReset()
    mocks.recordQuestionsConsent.mockResolvedValue(undefined)
  })

  it.each(['granted', 'refused'] as const)(
    'Given a decision of %s, should send it with the wording the person actually read',
    (decision) => {
      commitQuestionsConsent(decision)

      expect(mocks.recordQuestionsConsent).toHaveBeenCalledExactlyOnceWith({
        decision,
        consentVersion: QUESTION_CONSENT_VERSION,
      })
    },
  )

  it('Given the write rejects, should swallow it rather than surface an error or an unhandled rejection — the press must never be told it failed, and §18.18 forbids the banner', async () => {
    mocks.recordQuestionsConsent.mockRejectedValue(new Error('offline'))

    expect(() => commitQuestionsConsent('granted')).not.toThrow()
    await Promise.resolve()
    await Promise.resolve()
  })

  it('Given the call is slow, should return before it settles so the surface advances on the same frame', () => {
    mocks.recordQuestionsConsent.mockReturnValue(new Promise(() => {}))

    expect(commitQuestionsConsent('granted')).toBeUndefined()
  })
})
