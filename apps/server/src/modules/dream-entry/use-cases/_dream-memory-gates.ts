import { createHash } from 'node:crypto'
import {
  dreamMemoryConfig,
  dreamMemoryReaches,
} from '../../../services/day-page/dream-memory-config'
import { UserRepository } from '../../auth/repositories/user.repository'
import type { TransactionClient } from '../../../core/entity-repository/entity.repository'

export const DREAM_MEMORY_PROMPT_VERSION = 'dream-v2-1'
export const dreamTextHash = (text: string): string =>
  createHash('sha256').update(text).digest('hex')

export const dreamMemoryUser = async (userId: string, tx?: TransactionClient) => {
  const mode = dreamMemoryConfig.mode()
  if (mode === 'off') return null
  const user = await new UserRepository().getUnique({ where: { id: userId } }, tx)
  return user &&
    user.aiReflectionsEnabled &&
    user.dreamJournalEnabled &&
    dreamMemoryReaches(mode, user.email)
    ? user
    : null
}

export const claimedDreamHashes = (version: string | null): string[] =>
  (version?.split(':')[1]?.split(',') ?? [])
    .filter((hash) => /^[a-f0-9]{64}$/.test(hash))
    .slice(0, 4)
