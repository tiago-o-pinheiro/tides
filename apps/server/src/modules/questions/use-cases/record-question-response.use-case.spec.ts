import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RecordQuestionResponseInput } from '../schemas/questions.schema'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

const replaceForUserSpy = vi.fn()
const readConsentSpy = vi.fn()

vi.mock('../repositories/question-set-response.repository', () => ({
  QuestionSetResponseRepository: class {
    replaceForUser = replaceForUserSpy
  },
}))

vi.mock('./read-questions-consent.use-case', () => ({
  ReadQuestionsConsentUseCase: class {
    execute = readConsentSpy
  },
}))

const GRANTED = {
  standing: 'granted' as const,
  decidedAt: '2026-06-01T10:00:00.000Z',
  version: 'consent:2',
}

const { RecordQuestionResponseUseCase } = await import('./record-question-response.use-case')

const USER_ID = 'user-1'

const keptPayload: RecordQuestionResponseInput = {
  outcome: 'kept',
  itemSetVersion: 'items-1',
  consentVersion: 'consent-1',
  answers: [
    { itemId: 'tempo', kind: 'answered', optionId: 'blurred' },
    { itemId: 'weight', kind: 'passed' },
  ],
}

const storedRow = (overrides: Record<string, unknown>) => ({
  id: 'response-1',
  userId: USER_ID,
  outcome: 'kept',
  itemSetVersion: 'items-1',
  consentVersion: 'consent-1',
  answers: [],
  createdAt: new Date('2026-07-01T12:00:00.000Z'),
  ...overrides,
})

describe('[RecordQuestionResponseUseCase]', () => {
  beforeEach(() => {
    replaceForUserSpy
      .mockReset()
      .mockResolvedValue(storedRow({ answers: keptPayload.answers }))
    readConsentSpy.mockReset().mockResolvedValue(GRANTED)
  })

  it('Given a kept response, should write one row carrying the item-set and consent versions alongside the answers', async () => {
    await new RecordQuestionResponseUseCase().execute(USER_ID, keptPayload)

    expect(replaceForUserSpy).toHaveBeenCalledTimes(1)
    expect(replaceForUserSpy).toHaveBeenCalledWith({
      userId: USER_ID,
      outcome: 'kept',
      itemSetVersion: 'items-1',
      consentVersion: GRANTED.version,
      answers: keptPayload.answers,
    })
  })

  it('Given a kept response, should report the state of the row just written', async () => {
    const state = await new RecordQuestionResponseUseCase().execute(USER_ID, keptPayload)

    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 1,
      respondedAt: '2026-07-01T12:00:00.000Z',
      consentStanding: 'granted',
      consentDecidedAt: GRANTED.decidedAt,
      consentVersion: GRANTED.version,
    })
  })

  it('Given a kept response carrying no answers, should reject it before anything is written', async () => {
    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, { ...keptPayload, answers: [] }),
    ).rejects.toMatchObject({ code: 'QUESTION_RESPONSE_EMPTY' })
    expect(replaceForUserSpy).not.toHaveBeenCalled()
  })

  it('Given the same item twice, should reject it rather than let one item count twice', async () => {
    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, {
        ...keptPayload,
        answers: [
          { itemId: 'tempo', kind: 'answered', optionId: 'blurred' },
          { itemId: 'tempo', kind: 'answered', optionId: 'full' },
        ],
      }),
    ).rejects.toMatchObject({ code: 'QUESTION_RESPONSE_DUPLICATE_ITEM' })
    expect(replaceForUserSpy).not.toHaveBeenCalled()
  })

  it('Given a user who already holds answers, should replace them rather than refuse the write', async () => {
    const second: RecordQuestionResponseInput = {
      ...keptPayload,
      answers: [
        { itemId: 'tempo', kind: 'answered', optionId: 'slow-suited' },
        { itemId: 'weight', kind: 'answered', optionId: 'carrying' },
      ],
    }
    replaceForUserSpy.mockResolvedValue(
      storedRow({ answers: second.answers, createdAt: new Date('2026-09-01T09:00:00.000Z') }),
    )

    const state = await new RecordQuestionResponseUseCase().execute(USER_ID, second)

    expect(replaceForUserSpy).toHaveBeenCalledWith(
      expect.objectContaining({ answers: second.answers }),
    )
    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 2,
      respondedAt: '2026-09-01T09:00:00.000Z',
      consentStanding: 'granted',
      consentDecidedAt: GRANTED.decidedAt,
      consentVersion: GRANTED.version,
    })
  })
})

describe('[RecordQuestionResponseUseCase] the consent gate', () => {
  beforeEach(() => {
    replaceForUserSpy
      .mockReset()
      .mockResolvedValue(storedRow({ answers: keptPayload.answers }))
    readConsentSpy.mockReset().mockResolvedValue(GRANTED)
  })

  it('Given a user who was never asked, should refuse the write — the client gate is not the gate', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })

    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, keptPayload),
    ).rejects.toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING', statusCode: 403 })
    expect(replaceForUserSpy).not.toHaveBeenCalled()
  })

  it('Given a user who refused, should refuse the write rather than treat a recorded refusal as an absent one', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'refused',
      decidedAt: '2026-06-01T10:00:00.000Z',
      version: 'consent:2',
    })

    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, keptPayload),
    ).rejects.toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING', statusCode: 403 })
    expect(replaceForUserSpy).not.toHaveBeenCalled()
  })

  it('Given a granted standing carrying no version, should refuse rather than write a row that cannot say what was agreed to', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'granted',
      decidedAt: '2026-06-01T10:00:00.000Z',
      version: null,
    })

    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, keptPayload),
    ).rejects.toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING' })
    expect(replaceForUserSpy).not.toHaveBeenCalled()
  })

  it('Given a payload naming a consent version the server does not hold, should store the version the server holds — the client did not witness the consent moment', async () => {
    await new RecordQuestionResponseUseCase().execute(USER_ID, {
      ...keptPayload,
      consentVersion: 'consent:999',
    })

    expect(replaceForUserSpy).toHaveBeenCalledWith(
      expect.objectContaining({ consentVersion: GRANTED.version }),
    )
  })

  it('Given a user who was never asked, should refuse before the payload is even looked at — an empty answer set must not be the reason it fails', async () => {
    readConsentSpy.mockResolvedValue({
      standing: 'never-asked',
      decidedAt: null,
      version: null,
    })

    await expect(
      new RecordQuestionResponseUseCase().execute(USER_ID, { ...keptPayload, answers: [] }),
    ).rejects.toMatchObject({ code: 'QUESTIONS_CONSENT_MISSING' })
  })
})
