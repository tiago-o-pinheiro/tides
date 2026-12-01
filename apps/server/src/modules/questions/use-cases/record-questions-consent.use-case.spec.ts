import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const updateSpy = vi.fn()
const readConsentSpy = vi.fn()
const getStateSpy = vi.fn()

vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    update = updateSpy
  },
}))

vi.mock('./read-questions-consent.use-case', () => ({
  ReadQuestionsConsentUseCase: class {
    execute = readConsentSpy
  },
}))

vi.mock('./get-questions-state.use-case', () => ({
  GetQuestionsStateUseCase: class {
    execute = getStateSpy
  },
}))

const { RecordQuestionsConsentUseCase } = await import('./record-questions-consent.use-case')

const USER_ID = 'user-1'

const NEVER_ASKED = { standing: 'never-asked', decidedAt: null, version: null }

const state = {
  holdsAnswers: false,
  answeredItemCount: 0,
  respondedAt: null,
  consentStanding: 'granted',
  consentDecidedAt: '2026-09-01T10:00:00.000Z',
  consentVersion: 'consent:2',
}

describe('[RecordQuestionsConsentUseCase]', () => {
  beforeEach(() => {
    updateSpy.mockReset().mockResolvedValue({})
    readConsentSpy.mockReset().mockResolvedValue(NEVER_ASKED)
    getStateSpy.mockReset().mockResolvedValue(state)
  })

  it('Given a first grant, should write the moment, the wording and the decision together', async () => {
    await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'granted',
      consentVersion: 'consent:2',
    })

    expect(updateSpy).toHaveBeenCalledTimes(1)
    expect(updateSpy).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: {
        questionsConsentAt: expect.any(Date),
        questionsConsentVersion: 'consent:2',
        questionsConsentDecision: 'granted',
      },
    })
  })

  it('Given a refusal, should record it as a refusal rather than leave the columns absent', async () => {
    await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'refused',
      consentVersion: 'consent:2',
    })

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ questionsConsentDecision: 'refused' }),
      }),
    )
  })

  it('Given the same decision under the same wording again, should leave the stored moment alone', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'granted',
      decidedAt: '2026-08-01T10:00:00.000Z',
      version: 'consent:2',
    })

    await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'granted',
      consentVersion: 'consent:2',
    })

    expect(updateSpy).not.toHaveBeenCalled()
  })

  it('Given the same decision under newer wording, should record it again — the old consent covered the old words', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'granted',
      decidedAt: '2026-08-01T10:00:00.000Z',
      version: 'consent:2',
    })

    await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'granted',
      consentVersion: 'consent:3',
    })

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ questionsConsentVersion: 'consent:3' }),
      }),
    )
  })

  it('Given a refusal after a grant of the same wording, should record the change rather than read as a repeat', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'granted',
      decidedAt: '2026-08-01T10:00:00.000Z',
      version: 'consent:2',
    })

    await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'refused',
      consentVersion: 'consent:2',
    })

    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ questionsConsentDecision: 'refused' }),
      }),
    )
  })

  it('Given any decision, should answer with the state read back from the server rather than one it composed', async () => {
    const answered = await new RecordQuestionsConsentUseCase().execute(USER_ID, {
      decision: 'granted',
      consentVersion: 'consent:2',
    })

    expect(getStateSpy).toHaveBeenCalledWith(USER_ID)
    expect(answered).toEqual(state)
  })
})
