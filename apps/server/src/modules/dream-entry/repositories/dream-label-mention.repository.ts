import {
  EntityRepository,
  type TransactionClient,
} from '../../../core/entity-repository/entity.repository'
import { findMention, spanOfMention } from '../../day-page/lib/find-mention'

export class DreamLabelMentionRepository extends EntityRepository<
  'dreamLabelMention',
  Record<string, never>
> {
  constructor() {
    super('dreamLabelMention', {})
  }

  lockUser = (tx: TransactionClient, id: string): Promise<unknown> =>
    tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${id} FOR SHARE`

  lockDream = (tx: TransactionClient, id: string): Promise<unknown> =>
    tx.$queryRaw`SELECT "id" FROM "DreamEntry" WHERE "id" = ${id} FOR UPDATE`

  liveForDreams = (userId: string, ids: string[]) =>
    this.getMany({
      where: {
        userId,
        label: { userId },
        dreamEntryId: { in: ids },
        removedAt: null,
        staleAt: null,
        dreamEntry: { userId, OR: [{ safetyFlag: false }, { safetyFlag: null }] },
      },
      include: { label: true, dreamEntry: { select: { text: true } } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    }) as unknown as Promise<
      Array<{
        dreamEntryId: string
        span: string
        mention: string
        label: { id: string; kind: string; key: string; display: string | null }
        dreamEntry: { text: string }
      }>
    >

  refresh = async (id: string, tx?: TransactionClient): Promise<void> => {
    if (!tx)
      return this.transaction(async (client) => {
        await this.lockDream(client, id)
        await this.refresh(id, client)
      })
    const dream = await tx.dreamEntry.findUnique({ where: { id }, select: { text: true } })
    if (!dream) return
    const mentions = await tx.dreamLabelMention.findMany({ where: { dreamEntryId: id } })
    for (const mention of mentions) {
      const found = findMention(dream.text, mention.mention)
      await tx.dreamLabelMention.update({
        where: { id: mention.id },
        data: found
          ? { mention: found.text, span: spanOfMention(dream.text, found), staleAt: null }
          : { staleAt: mention.staleAt ?? new Date() },
      })
    }
  }

  setRemoved = (userId: string, dreamEntryId: string, labelId: string, removed: boolean) =>
    this.transaction(async (tx) => {
      await this.lockDream(tx, dreamEntryId)
      const mention = await tx.dreamLabelMention.findFirst({
        where: { userId, dreamEntryId, labelId, label: { userId }, dreamEntry: { userId } },
      })
      if (!mention) return false
      await tx.dreamLabelMention.update({
        where: { id: mention.id },
        data: { removedAt: removed ? (mention.removedAt ?? new Date()) : null },
      })
      await this.refresh(dreamEntryId, tx)
      return true
    })
}
