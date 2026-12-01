import { describe, expect, it } from 'vitest'
import type { QuestionSetResponse } from '@prisma/client'
import {
  countAnsweredItems,
  readAnswerKinds,
  readStoredAnswers,
  toHeldAnswersState,
} from './stored-answers.adapter'

const row = (
  overrides: Partial<QuestionSetResponse> & Pick<QuestionSetResponse, 'outcome'>,
): QuestionSetResponse =>
  ({
    id: 'response-1',
    userId: 'user-1',
    itemSetVersion: 'items-1',
    consentVersion: 'consent-1',
    answers: [],
    createdAt: new Date('2026-07-01T12:00:00.000Z'),
    ...overrides,
  }) as QuestionSetResponse

describe('[stored-answers] reading a stored row', () => {
  it('Given a passed answer, should keep it as an entry rather than dropping it', () => {
    expect(readStoredAnswers([{ itemId: 'weight', kind: 'passed' }])).toEqual([
      { itemId: 'weight', kind: 'passed' },
    ])
  })

  it('Given an answer whose optionId is missing, should discard it rather than read it as a pass', () => {
    expect(readStoredAnswers([{ itemId: 'weight', kind: 'answered' }])).toEqual([])
  })

  it('Given answers JSON that is not an array, should read no answers rather than throwing', () => {
    expect(readStoredAnswers('not-an-array')).toEqual([])
  })

  it('Given a chosen answer, should project it to its kind alone so no count can see the option', () => {
    expect(
      readAnswerKinds([{ itemId: 'tempo', kind: 'answered', optionId: 'blurred' }]),
    ).toEqual([{ kind: 'answered' }])
  })
})

describe('[stored-answers] counting', () => {
  it('Given a mix of answered and passed items, should count only the answered ones', () => {
    expect(
      countAnsweredItems([{ kind: 'answered' }, { kind: 'passed' }, { kind: 'answered' }]),
    ).toBe(2)
  })

  it('Given only passed items, should count nothing — a passed item contributes no credit', () => {
    expect(countAnsweredItems([{ kind: 'passed' }, { kind: 'passed' }])).toBe(0)
  })
})

describe('[stored-answers] the state describes the answers being held', () => {
  it('Given a kept response where every item was passed, should hold answers while counting none', () => {
    const state = toHeldAnswersState([
      row({
        outcome: 'kept',
        answers: [
          { itemId: 'tempo', kind: 'passed' },
          { itemId: 'weight', kind: 'passed' },
        ],
      } as Partial<QuestionSetResponse> & { outcome: string }),
    ])

    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 0,
      respondedAt: '2026-07-01T12:00:00.000Z',
    })
  })

  it('Given a legacy row whose outcome is not kept, should read as nothing held and no responded date', () => {
    const state = toHeldAnswersState([row({ outcome: 'declined', answers: [] })])

    expect(state).toEqual({
      holdsAnswers: false,
      answeredItemCount: 0,
      respondedAt: null,
    })
  })

  it('Given a legacy row newer than the kept one, should date the state by the kept row rather than by the last interaction', () => {
    const state = toHeldAnswersState([
      row({
        outcome: 'declined',
        answers: [],
        createdAt: new Date('2026-08-20T12:00:00.000Z'),
      } as Partial<QuestionSetResponse> & { outcome: string }),
      row({
        outcome: 'kept',
        answers: [{ itemId: 'tempo', kind: 'answered', optionId: 'blurred' }],
        createdAt: new Date('2026-07-01T12:00:00.000Z'),
      } as Partial<QuestionSetResponse> & { outcome: string }),
    ])

    expect(state).toEqual({
      holdsAnswers: true,
      answeredItemCount: 1,
      respondedAt: '2026-07-01T12:00:00.000Z',
    })
  })

  it('Given a kept response with two answered items, should report the answered count', () => {
    const state = toHeldAnswersState([
      row({
        outcome: 'kept',
        answers: [
          { itemId: 'tempo', kind: 'answered', optionId: 'blurred' },
          { itemId: 'weight', kind: 'passed' },
          { itemId: 'agency', kind: 'answered', optionId: 'living' },
        ],
      } as Partial<QuestionSetResponse> & { outcome: string }),
    ])

    expect(state.answeredItemCount).toBe(2)
  })

  it('Given no rows, should report nothing held and no responded date', () => {
    expect(toHeldAnswersState([])).toEqual({
      holdsAnswers: false,
      answeredItemCount: 0,
      respondedAt: null,
    })
  })
})
