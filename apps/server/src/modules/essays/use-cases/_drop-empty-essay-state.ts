import type { EssayState as PrismaEssayState } from '@prisma/client'
import { EssayStateRepository } from '../repositories/essay-state.repository'
import type { EssayState } from '../schemas/essays.schema'
import { emptyEssayState, encodeEssayState } from './_encode-essay-state'

type Row = Pick<PrismaEssayState, 'essayId' | 'userId' | 'pinnedAt' | 'dismissedAt' | 'releasedAt'>

export const holdsNothing = (row: Pick<Row, 'pinnedAt' | 'dismissedAt' | 'releasedAt'>): boolean =>
  row.pinnedAt === null && row.dismissedAt === null && row.releasedAt === null

export const encodeOrDropEmpty = async (
  repository: EssayStateRepository,
  row: Row,
): Promise<EssayState> => {
  if (!holdsNothing(row)) return encodeEssayState(row)
  await repository.delete({
    where: { userId_essayId: { userId: row.userId, essayId: row.essayId } },
  })
  return emptyEssayState(row.essayId)
}
