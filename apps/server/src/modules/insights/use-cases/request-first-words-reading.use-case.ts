import type { FastifyBaseLogger } from 'fastify'
import type { MindsetTimeOfDay } from '@tides/insights'
import { enqueue } from '../../../services/dispatch-queue/dispatch-queue'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import { DispatchInsightUseCase } from './dispatch-insight.use-case'
import { isMindsetRow } from './_reading-history'

export type FirstWordsReadingInput = {
  userId: string
  moodEntryId: string
  safetyFlagged: boolean
  timeOfDay: MindsetTimeOfDay
  astrologyCapable: boolean
  log?: FastifyBaseLogger | undefined
}

export class RequestFirstWordsReadingUseCase {
  private readonly insightRepository = new InsightItemRepository()

  execute = async ({
    userId,
    moodEntryId,
    safetyFlagged,
    timeOfDay,
    astrologyCapable,
    log,
  }: FirstWordsReadingInput): Promise<void> => {
    const dailyRowsOfEntry = { userId, moodEntryId, cadence: 'daily' }
    const readings = await this.insightRepository.getMany({ where: dailyRowsOfEntry })
    if (readings.some((reading) => !isMindsetRow(reading))) return

    const wordlessReadingIds = readings.map((reading) => reading.id)
    const removeWordlessReadings = () =>
      this.insightRepository.deleteMany({ where: { id: { in: wordlessReadingIds } } })
    if (safetyFlagged) {
      await removeWordlessReadings()
      return
    }

    const accepted = enqueue(
      () =>
        new DispatchInsightUseCase().execute({
          moodEntryId,
          userId,
          kind: 'reflection',
          timeOfDay,
          astrologyCapable,
          log,
        }),
      log,
    )
    if (!accepted) {
      log?.warn(
        { event: 'dispatch.queue.dropped', moodEntryId },
        'first-words reading dispatch dropped: pending cap reached',
      )
      return
    }
    await removeWordlessReadings()
    log?.info(
      { event: 'ai.reading.first_words_requested', moodEntryId },
      'First words earned a new reading',
    )
  }
}
