import { Prisma } from '@prisma/client'
import type { QuestionSetResponse } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import type { QuestionSetOutcome } from '../types/questions.types'
import type { StorableQuestionAnswer } from '../types/questions.types'

export const QuestionSetResponseInclude = {} as const

export type RecordQuestionSetResponseInput = {
  userId: string
  outcome: QuestionSetOutcome
  itemSetVersion: string
  consentVersion: string
  answers: StorableQuestionAnswer[]
}

export class QuestionSetResponseRepository extends EntityRepository<
  'questionSetResponse',
  typeof QuestionSetResponseInclude
> {
  constructor() {
    super('questionSetResponse', QuestionSetResponseInclude)
  }

  forUser = (userId: string): Promise<QuestionSetResponse[]> =>
    this.getMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    }) as unknown as Promise<QuestionSetResponse[]>

  // One held set per user, always the current one. The delete and the create
  // share a transaction so there is never a window with nothing held and never
  // a moment with two sets held at once.
  replaceForUser = (
    input: RecordQuestionSetResponseInput,
  ): Promise<QuestionSetResponse> =>
    this.transaction(async (tx) => {
      await this.deleteMany({ where: { userId: input.userId } }, tx)
      return this.create(
        {
          data: {
            userId: input.userId,
            outcome: input.outcome,
            itemSetVersion: input.itemSetVersion,
            consentVersion: input.consentVersion,
            answers: input.answers as unknown as Prisma.InputJsonValue,
          },
        },
        tx,
      ) as unknown as Promise<QuestionSetResponse>
    })
}
