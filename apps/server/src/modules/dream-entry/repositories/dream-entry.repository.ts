import type { DreamEntry, Prisma } from '@prisma/client'
import { DomainError } from '../../../core/errors/domain-error'
import { DreamLabelMentionRepository } from './dream-label-mention.repository'
import { dreamMemoryUser } from '../use-cases/_dream-memory-gates'
import { dreamScreenFields, type screenDream } from '../use-cases/_screen-dream'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const DreamEntryInclude = {} as const

export class DreamEntryRepository extends EntityRepository<'dreamEntry', typeof DreamEntryInclude> {
  saveTextEdit = (
    userId: string,
    existing: DreamEntry,
    data: Prisma.DreamEntryUpdateInput,
    screen: Awaited<ReturnType<typeof screenDream>>,
  ): Promise<DreamEntry> =>
    this.transaction(async (tx) => {
      const mentions = new DreamLabelMentionRepository()
      await mentions.lockDream(tx, existing.id)
      const current = await this.getUnique({ where: { id: existing.id } }, tx)
      if (!current || current.userId !== userId)
        throw new DomainError({ code: 'NOT_FOUND', message: 'Dream not found.', statusCode: 404 })
      if (current.text !== existing.text)
        throw new DomainError({
          code: 'DREAM_CHANGED',
          message: 'Dream changed during save.',
          statusCode: 409,
        })
      const eligible = screen !== null && (await dreamMemoryUser(userId, tx)) !== null
      const row = await this.update(
        {
          where: { id: existing.id },
          data: { ...data, ...dreamScreenFields(eligible ? screen : null, current.safetyFlag) },
        },
        tx,
      )
      await mentions.refresh(existing.id, tx)
      return row
    })

  constructor() {
    super('dreamEntry', DreamEntryInclude)
  }
}
