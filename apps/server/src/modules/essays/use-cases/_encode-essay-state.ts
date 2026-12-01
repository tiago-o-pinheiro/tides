import type { EssayState as PrismaEssayState } from '@prisma/client'
import type { EssayState } from '../schemas/essays.schema'

export const encodeEssayState = (
  row: Pick<PrismaEssayState, 'essayId' | 'pinnedAt' | 'dismissedAt' | 'releasedAt'>,
): EssayState => ({
  essayId: row.essayId,
  pinnedAt: row.pinnedAt ? row.pinnedAt.toISOString() : null,
  dismissedAt: row.dismissedAt ? row.dismissedAt.toISOString() : null,
  releasedAt: row.releasedAt ? row.releasedAt.toISOString() : null,
})

export const emptyEssayState = (essayId: string): EssayState => ({
  essayId,
  pinnedAt: null,
  dismissedAt: null,
  releasedAt: null,
})
