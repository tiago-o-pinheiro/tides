import type { ThreadChoice } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'

export const ThreadChoiceInclude = {} as const

const KEEP_ATTEMPTS = 2

export class ThreadChoiceRepository extends EntityRepository<'threadChoice', typeof ThreadChoiceInclude> {
  constructor() {
    super('threadChoice', ThreadChoiceInclude)
  }

  findByEntry = (moodEntryId: string): Promise<ThreadChoice | null> =>
    this.getUnique({ where: { moodEntryId } })

  keep = async (userId: string, moodEntryId: string, label: string, now: Date): Promise<ThreadChoice> => {
    for (let attempt = 1; ; attempt += 1) {
      try {
        return await this.transaction(async (tx) => {
          await tx.threadChoice.updateMany({
            where: { activeFor: userId, NOT: { moodEntryId } },
            data: { activeFor: null },
          })
          return tx.threadChoice.upsert({
            where: { moodEntryId },
            create: { userId, moodEntryId, label, chosenAt: now, activeFor: userId },
            update: { chosenAt: now, activeFor: userId, declinedAt: null, droppedAt: null },
          })
        })
      } catch (error) {
        if (!isUniqueConstraintError(error) || attempt >= KEEP_ATTEMPTS) throw error
      }
    }
  }

  decline = (userId: string, moodEntryId: string, label: string, now: Date): Promise<ThreadChoice> =>
    this.upsert({
      where: { moodEntryId },
      create: { userId, moodEntryId, label, declinedAt: now },
      update: { declinedAt: now, chosenAt: null, activeFor: null },
    })

  dropOffer = (userId: string, moodEntryId: string, label: string, now: Date) =>
    this.transaction(async (tx) => {
      const row = await tx.threadChoice.upsert({
        where: { moodEntryId },
        create: { userId, moodEntryId, label, droppedAt: now },
        update: { activeFor: null },
      })
      if (row.droppedAt !== null) return
      await tx.threadChoice.update({ where: { id: row.id }, data: { droppedAt: now, activeFor: null } })
    })

  findKept = (userId: string, chosenSince: Date): Promise<ThreadChoice | null> =>
    this.getOne({
      where: {
        userId,
        activeFor: userId,
        droppedAt: null,
        resumedAt: null,
        chosenAt: { gte: chosenSince },
        moodEntry: { safetyFlag: false },
      },
      orderBy: { chosenAt: 'desc' },
    })

  drop = (userId: string, id: string, now: Date) =>
    this.updateMany({
      where: { id, userId, droppedAt: null },
      data: { droppedAt: now, activeFor: null },
    })

  findActive = (userId: string, id: string): Promise<ThreadChoice | null> =>
    this.getOne({
      where: { id, userId, activeFor: userId, droppedAt: null, resumedAt: null, moodEntry: { safetyFlag: false } },
    })

  markResumed = (userId: string, id: string, resumedInEntryId: string, now: Date) =>
    this.updateMany({
      where: { id, userId, activeFor: userId, droppedAt: null, resumedAt: null, moodEntry: { safetyFlag: false } },
      data: { resumedAt: now, resumedInEntryId, activeFor: null },
    })

  findRelevantLabels = async (userId: string, droppedSince: Date): Promise<string[]> => {
    const rows = await this.getMany({
      where: {
        userId,
        OR: [{ activeFor: userId }, { droppedAt: { gte: droppedSince } }],
      },
      select: { label: true },
    })
    return (rows as unknown as { label: string }[]).map((row) => row.label)
  }
}
