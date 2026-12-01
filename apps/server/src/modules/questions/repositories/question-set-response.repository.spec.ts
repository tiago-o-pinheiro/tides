import { FormatRegistry } from '@sinclair/typebox'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { RecordQuestionResponseInput } from '../schemas/questions.schema'

const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/
FormatRegistry.Set('date-time', (value) => ISO_DATE_TIME.test(value))

type Row = {
  id: string
  userId: string
  outcome: string
  itemSetVersion: string
  consentVersion: string
  answers: unknown
  createdAt: Date
}

const table = vi.hoisted(() => ({ rows: [] as Row[], calls: [] as string[], nextId: 0, clock: 0 }))

const delegate = vi.hoisted(() => ({
  findMany: vi.fn(async ({ where }: { where: { userId: string } }) => {
    table.calls.push('findMany')
    return table.rows
      .filter((row) => row.userId === where.userId)
      .sort((left, right) => right.createdAt.getTime() - left.createdAt.getTime())
  }),
  deleteMany: vi.fn(async ({ where }: { where: { userId: string } }) => {
    table.calls.push('deleteMany')
    table.rows = table.rows.filter((row) => row.userId !== where.userId)
  }),
  create: vi.fn(async ({ data }: { data: Omit<Row, 'id' | 'createdAt'> }) => {
    table.calls.push('create')
    table.nextId += 1
    table.clock += 1
    const row: Row = {
      ...data,
      id: `response-${table.nextId}`,
      createdAt: new Date(Date.UTC(2026, 8, table.clock, 9, 0, 0)),
    }
    table.rows = [...table.rows, row]
    return row
  }),
}))

const CONSENT_AT = new Date('2026-08-01T10:00:00.000Z')

const consentColumns = vi.hoisted(() => ({
  questionsConsentAt: new Date('2026-08-01T10:00:00.000Z'),
  questionsConsentVersion: 'consent:2',
  questionsConsentDecision: 'granted',
}))

vi.mock('../../../services/db/prisma', () => ({
  prisma: {
    user: { findUnique: vi.fn(async () => consentColumns) },
    questionSetResponse: delegate,
    $transaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) => {
      table.calls.push('transaction:open')
      const result = await fn({ questionSetResponse: delegate })
      table.calls.push('transaction:close')
      return result
    }),
  },
}))

const { RecordQuestionResponseUseCase } = await import(
  '../use-cases/record-question-response.use-case'
)
const { GetQuestionsStateUseCase } = await import('../use-cases/get-questions-state.use-case')

const USER_ID = 'user-1'
const OTHER_USER_ID = 'user-2'

const response = (
  answers: RecordQuestionResponseInput['answers'],
): RecordQuestionResponseInput => ({
  outcome: 'kept',
  itemSetVersion: 'items-1',
  consentVersion: 'consent-1',
  answers,
})

const first = response([
  { itemId: 'tempo', kind: 'answered', optionId: 'blurred' },
  { itemId: 'weight', kind: 'passed' },
])

const second = response([
  { itemId: 'tempo', kind: 'answered', optionId: 'slow-suited' },
  { itemId: 'weight', kind: 'answered', optionId: 'carrying' },
  { itemId: 'agency', kind: 'answered', optionId: 'living' },
])

beforeEach(() => {
  table.rows = []
  table.calls = []
  table.nextId = 0
  table.clock = 0
  delegate.findMany.mockClear()
  delegate.deleteMany.mockClear()
  delegate.create.mockClear()
})

describe('[QuestionSetResponseRepository] answering again replaces the set', () => {
  it('Given a second response, should leave exactly one row and should be the new one', async () => {
    const useCase = new RecordQuestionResponseUseCase()
    await useCase.execute(USER_ID, first)
    await useCase.execute(USER_ID, second)

    expect(table.rows).toHaveLength(1)
    expect(table.rows[0]?.answers).toEqual(second.answers)
  })

  it('Given a second response, should report a state derived from it rather than from the set it replaced', async () => {
    const useCase = new RecordQuestionResponseUseCase()
    await useCase.execute(USER_ID, first)
    const state = await useCase.execute(USER_ID, second)

    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 3,
      respondedAt: '2026-09-02T09:00:00.000Z',
      consentStanding: 'granted',
      consentDecidedAt: CONSENT_AT.toISOString(),
      consentVersion: 'consent:2',
    })
  })

  it('Given a second response, should leave the state read back from the table agreeing with the state returned', async () => {
    const useCase = new RecordQuestionResponseUseCase()
    await useCase.execute(USER_ID, first)
    const written = await useCase.execute(USER_ID, second)

    expect(await new GetQuestionsStateUseCase().execute(USER_ID)).toEqual(written)
  })

  it('Given the replacement, should delete and create inside one transaction so the set is never absent and never doubled', async () => {
    await new RecordQuestionResponseUseCase().execute(USER_ID, first)

    expect(table.calls).toEqual([
      'transaction:open',
      'deleteMany',
      'create',
      'transaction:close',
    ])
  })

  it('Given another account holding a set, should replace only the answering account’s row', async () => {
    const useCase = new RecordQuestionResponseUseCase()
    await useCase.execute(OTHER_USER_ID, first)
    await useCase.execute(USER_ID, first)
    await useCase.execute(USER_ID, second)

    expect(table.rows.map((row) => row.userId).sort()).toEqual([USER_ID, OTHER_USER_ID])
    expect(table.rows.find((row) => row.userId === OTHER_USER_ID)?.answers).toEqual(
      first.answers,
    )
  })
})
