import { EssayStateRepository } from '../repositories/essay-state.repository'
import type { GetEssayStatesResponse } from '../schemas/essays.schema'
import { encodeEssayState } from './_encode-essay-state'

export const RELEASE_RETENTION_DAYS = 8

const MS_PER_DAY = 24 * 60 * 60 * 1000

export class GetEssayStatesUseCase {
  private readonly essayStateRepository = new EssayStateRepository()

  execute = async (userId: string, now: Date = new Date()): Promise<GetEssayStatesResponse> => {
    await this.forgetReleasesFromEarlierWeeks(userId, now)
    const rows = await this.essayStateRepository.getMany({
      where: {
        userId,
        OR: [
          { pinnedAt: { not: null } },
          { dismissedAt: { not: null } },
          { releasedAt: { not: null } },
        ],
      },
      orderBy: { essayId: 'asc' },
    })
    return { states: rows.map(encodeEssayState) }
  }

  private forgetReleasesFromEarlierWeeks = async (userId: string, now: Date): Promise<void> => {
    const cutoff = new Date(now.getTime() - RELEASE_RETENTION_DAYS * MS_PER_DAY)
    await this.essayStateRepository.updateMany({
      where: { userId, releasedAt: { lt: cutoff } },
      data: { releasedAt: null },
    })
    await this.essayStateRepository.deleteMany({
      where: { userId, pinnedAt: null, dismissedAt: null, releasedAt: null },
    })
  }
}
