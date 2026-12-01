import type { FastifyBaseLogger } from 'fastify'
import type { RecordMemoryFactInput } from '../../insights/repositories/user-memory-fact.repository'
import { UserLabelRepository } from '../repositories/user-label.repository'

export const ENTRY_LABELS_EXTRACTION_VERSION = 'v2'

export const labelledFactOf = (fact: RecordMemoryFactInput): RecordMemoryFactInput => ({
  ...fact,
  extractionVersion: ENTRY_LABELS_EXTRACTION_VERSION,
})

export const loadKnownNames = async (userId: string, log?: FastifyBaseLogger | undefined): Promise<string[]> => {
  try {
    return await new UserLabelRepository().knownNames(userId)
  } catch (err) {
    log?.warn({ err }, '[ai:dispatch] known names unavailable')
    return []
  }
}
