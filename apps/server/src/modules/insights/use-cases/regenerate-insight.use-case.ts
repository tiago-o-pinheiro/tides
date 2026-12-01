import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { MoodEntryRepository } from '../../mood-entry/repositories/mood-entry.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { DispatchInsightUseCase } from './dispatch-insight.use-case'
import type { RegenerateInsightInput } from '../schemas/insight.schema'

export class RegenerateInsightUseCase {
  private readonly moodEntryRepository = new MoodEntryRepository()
  private readonly insightRepository = new InsightItemRepository()

  execute = async (
    userId: string,
    payload: RegenerateInsightInput,
    log?: FastifyBaseLogger | undefined,
  ): Promise<void> => {
    const { moodEntryId } = payload

    const existing = await this.moodEntryRepository.getUnique({
      where: { id: moodEntryId },
    })
    if (!existing || existing.userId !== userId) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'Entry not found.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    await this.insightRepository.deleteMany({
      where: { moodEntryId },
    })

    log?.info(`[ai:dispatch] regenerate fired for entry=${moodEntryId}`)

    void new DispatchInsightUseCase().execute({ moodEntryId, userId, log })
  }
}
