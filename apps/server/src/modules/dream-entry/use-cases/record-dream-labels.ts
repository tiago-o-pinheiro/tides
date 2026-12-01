import type { AiMemoryBlock } from '../../../services/ai/parse-ai-json'
import { isTransactionConflict } from '../../day-page/lib/is-transaction-conflict'
import { dreamLabelCandidates } from './_dream-label-candidates'
import { UserLabelRepository } from '../../day-page/repositories/user-label.repository'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import { DreamLabelMentionRepository } from '../repositories/dream-label-mention.repository'
import { dreamMemoryUser, dreamTextHash } from './_dream-memory-gates'

const persistDreamLabels = async (
  userId: string,
  dreamEntryId: string,
  textHash: string,
  block: AiMemoryBlock,
): Promise<void> => {
  const mentions = new DreamLabelMentionRepository()
  const labels = new UserLabelRepository()
  const dreams = new DreamEntryRepository()
  await mentions.transaction(async (tx) => {
    await mentions.lockUser(tx, userId)
    await mentions.lockDream(tx, dreamEntryId)
    const dream = await dreams.getUnique({ where: { id: dreamEntryId } }, tx)
    if (
      !dream ||
      dream.userId !== userId ||
      dream.safetyFlag === true ||
      dreamTextHash(dream.text) !== textHash ||
      !(await dreamMemoryUser(userId, tx))
    )
      return
    for (const item of dreamLabelCandidates(dream.text, block)) {
      const existing = (await labels.findByKeys(userId, item.kind, [item.key], tx))[0]
      const label =
        existing ??
        (await labels.findOrCreate(userId, item.kind, item.key, item.name, dream.capturedAt, tx))
      const state = await mentions.getUnique(
        { where: { dreamEntryId_labelId: { dreamEntryId, labelId: label.id } } },
        tx,
      )
      if (state?.removedAt) continue
      await mentions.upsert(
        {
          where: { dreamEntryId_labelId: { dreamEntryId, labelId: label.id } },
          create: {
            userId,
            dreamEntryId,
            labelId: label.id,
            mention: item.mention,
            span: item.span,
            capturedAt: dream.capturedAt,
          },
          update: { mention: item.mention, span: item.span, staleAt: null },
        },
        tx,
      )
      await labels.touch(label.id, dream.capturedAt, tx)
    }
    await dreams.update({ where: { id: dreamEntryId }, data: { labelledTextHash: textHash } }, tx)
  })
}

export const recordDreamLabels = async (
  userId: string,
  dreamEntryId: string,
  textHash: string,
  block: AiMemoryBlock,
): Promise<void> => {
  try {
    await persistDreamLabels(userId, dreamEntryId, textHash, block)
  } catch (error) {
    if (!isTransactionConflict(error)) throw error
    await persistDreamLabels(userId, dreamEntryId, textHash, block)
  }
}
