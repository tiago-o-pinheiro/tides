import type { EntryReply } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const EntryReplyInclude = {} as const

export type NewEntryReply = {
  userId: string
  moodEntryId: string
  turn: number
  clientTurnId: string
  text: string
  safetyFlag: boolean
  locale: string
}

export class EntryReplyRepository extends EntityRepository<'entryReply', typeof EntryReplyInclude> {
  constructor() {
    super('entryReply', EntryReplyInclude)
  }

  listByEntry = (moodEntryId: string): Promise<EntryReply[]> =>
    this.getMany({ where: { moodEntryId }, orderBy: { turn: 'asc' } })

  findByClientTurnId = (userId: string, moodEntryId: string, clientTurnId: string): Promise<EntryReply | null> =>
    this.getOne({ where: { userId, moodEntryId, clientTurnId } })

  insert = (reply: NewEntryReply): Promise<EntryReply> => this.create({ data: reply })

  setAnswer = async (id: string, answer: string, answerSource: 'ai' | 'canned', now: Date): Promise<void> => {
    await this.updateMany({
      where: { id, answer: null },
      data: { answer, answerSource, answeredAt: now },
    })
  }

  listUnansweredBefore = (moodEntryId: string, createdBefore: Date): Promise<EntryReply[]> =>
    this.getMany({
      where: { moodEntryId, answer: null, safetyFlag: false, createdAt: { lt: createdBefore } },
      orderBy: { turn: 'asc' },
    })
}
