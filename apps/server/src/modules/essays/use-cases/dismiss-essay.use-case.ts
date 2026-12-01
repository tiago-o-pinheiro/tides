import { EssayStateRepository } from '../repositories/essay-state.repository'
import type { EssayState } from '../schemas/essays.schema'
import { assertEssayExists } from './_assert-essay-exists'
import { encodeEssayState } from './_encode-essay-state'

export class DismissEssayUseCase {
  private readonly essayStateRepository = new EssayStateRepository()

  execute = async (userId: string, essayId: string): Promise<EssayState> => {
    assertEssayExists(essayId)
    const existing = await this.essayStateRepository.getUnique({
      where: { userId_essayId: { userId, essayId } },
    })
    const dismissedAt = existing?.dismissedAt ?? new Date()
    const row = await this.essayStateRepository.upsert({
      where: { userId_essayId: { userId, essayId } },
      create: { userId, essayId, dismissedAt, pinnedAt: null },
      update: { dismissedAt, pinnedAt: null },
    })
    return encodeEssayState(row)
  }
}
