import { EssayStateRepository } from '../repositories/essay-state.repository'
import type { EssayState } from '../schemas/essays.schema'
import { assertEssayExists } from './_assert-essay-exists'
import { encodeEssayState } from './_encode-essay-state'

export class PinEssayUseCase {
  private readonly essayStateRepository = new EssayStateRepository()

  execute = async (userId: string, essayId: string): Promise<EssayState> => {
    assertEssayExists(essayId)
    const existing = await this.essayStateRepository.getUnique({
      where: { userId_essayId: { userId, essayId } },
    })
    const pinnedAt = existing?.pinnedAt ?? new Date()
    const row = await this.essayStateRepository.upsert({
      where: { userId_essayId: { userId, essayId } },
      create: { userId, essayId, pinnedAt, dismissedAt: null, releasedAt: null },
      update: { pinnedAt, dismissedAt: null, releasedAt: null },
    })
    return encodeEssayState(row)
  }
}
