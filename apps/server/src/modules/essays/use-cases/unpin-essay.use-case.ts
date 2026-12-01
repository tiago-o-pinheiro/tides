import { EssayStateRepository } from '../repositories/essay-state.repository'
import type { EssayState } from '../schemas/essays.schema'
import { assertEssayExists } from './_assert-essay-exists'
import { emptyEssayState, encodeEssayState } from './_encode-essay-state'
import { encodeOrDropEmpty } from './_drop-empty-essay-state'

export class UnpinEssayUseCase {
  private readonly essayStateRepository = new EssayStateRepository()

  execute = async (
    userId: string,
    essayId: string,
    withholdForWeek = false,
  ): Promise<EssayState> => {
    assertEssayExists(essayId)
    const existing = await this.essayStateRepository.getUnique({
      where: { userId_essayId: { userId, essayId } },
    })
    if (!existing) return emptyEssayState(essayId)
    if (existing.pinnedAt === null) return encodeEssayState(existing)
    const row = await this.essayStateRepository.update({
      where: { userId_essayId: { userId, essayId } },
      data: withholdForWeek ? { pinnedAt: null, releasedAt: new Date() } : { pinnedAt: null },
    })
    return encodeOrDropEmpty(this.essayStateRepository, row)
  }
}
