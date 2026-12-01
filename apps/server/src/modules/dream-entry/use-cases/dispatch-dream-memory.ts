import type { FastifyBaseLogger } from 'fastify'
import { enqueue } from '../../../services/dispatch-queue/dispatch-queue'
import { getMemoryExtraction } from '../../../services/ai/get-memory-extraction'
import { writtenInFrom } from '../../../services/ai/build-extraction-prompt'
import { UserLabelRepository } from '../../day-page/repositories/user-label.repository'
import { DreamLabelMentionRepository } from '../repositories/dream-label-mention.repository'
import { DreamEntryRepository } from '../repositories/dream-entry.repository'
import {
  dreamMemoryUser,
  dreamTextHash,
  DREAM_MEMORY_PROMPT_VERSION,
  claimedDreamHashes,
} from './_dream-memory-gates'
import { recordDreamLabels } from './record-dream-labels'

export const extractDreamMemory = async (
  userId: string,
  dreamEntryId: string,
  textHash: string,
  log?: FastifyBaseLogger,
): Promise<void> => {
  const mentions = new DreamLabelMentionRepository()
  const claimed = await mentions.transaction(async (tx) => {
    await mentions.lockDream(tx, dreamEntryId)
    const dream = await new DreamEntryRepository().getUnique({ where: { id: dreamEntryId } }, tx)
    if (
      !dream ||
      dream.userId !== userId ||
      dream.safetyFlag === true ||
      dreamTextHash(dream.text) !== textHash ||
      dream.memoryVersions >= 4 ||
      claimedDreamHashes(dream.memoryPromptVersion).includes(textHash) ||
      dream.labelledTextHash === textHash ||
      !(await dreamMemoryUser(userId, tx))
    )
      return false
    // Four hashes preserve A→B→A idempotency across restarts without a run table.
    const claimKey = `${DREAM_MEMORY_PROMPT_VERSION}:${[...claimedDreamHashes(dream.memoryPromptVersion), textHash].join(',')}`
    await tx.dreamEntry.update({
      where: { id: dreamEntryId },
      data: { memoryVersions: { increment: 1 }, memoryPromptVersion: claimKey },
    })
    return true
  })
  if (!claimed) return
  const knownNames = await new UserLabelRepository().knownNames(userId)
  const dream = await new DreamEntryRepository().getUnique({ where: { id: dreamEntryId } })
  const user = await dreamMemoryUser(userId)
  if (
    !user ||
    !dream ||
    dream.userId !== userId ||
    dream.safetyFlag === true ||
    dreamTextHash(dream.text) !== textHash
  )
    return
  const block = await getMemoryExtraction(
    {
      kind: 'dream',
      text: dream.text,
      descriptor: dream.descriptor,
      writtenIn: writtenInFrom(user.language),
      entryLabels: { knownNames },
    },
    log,
    'memory-dream',
  )
  if (block) await recordDreamLabels(userId, dreamEntryId, textHash, block)
}

export const dispatchDreamMemory = (
  userId: string,
  dreamEntryId: string,
  textHash: string,
  log?: FastifyBaseLogger,
): boolean =>
  enqueue(async () => {
    try {
      await extractDreamMemory(userId, dreamEntryId, textHash, log)
    } catch {
      log?.warn({ event: 'dream.memory.failed', dreamEntryId }, 'Dream labels unavailable')
    }
  }, log)
