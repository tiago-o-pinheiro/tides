import type { FastifyBaseLogger } from 'fastify'
import type { Prisma } from '@prisma/client'
import { normalizeLocale } from '@tides/translations'
import {
  composeReadingBody,
  readStoredReading,
  withoutEcho,
} from '../../../services/ai/reading/compose-reading-body'
import { InsightItemRepository } from '../repositories/insight-item.repository'

export type QuotedSource = { reflection: string; safetyFlag: boolean }

export type ReleaseQuotedEchoesInput = {
  userId: string
  moodEntryId: string
  source: QuotedSource | null
  log?: FastifyBaseLogger | undefined
}

const stillQuotable = (source: QuotedSource | null, text: string): boolean =>
  source !== null && !source.safetyFlag && source.reflection.includes(text)

export class ReleaseQuotedEchoesUseCase {
  private readonly insightItemRepository = new InsightItemRepository()

  execute = async ({ userId, moodEntryId, source, log }: ReleaseQuotedEchoesInput): Promise<number> => {
    const rows = await this.insightItemRepository.getMany({
      where: { userId, cadence: 'daily', readingJson: { path: ['echo', 'moodEntryId'], equals: moodEntryId } },
      select: { id: true, locale: true, readingJson: true },
    })

    let released = 0
    for (const row of rows) {
      const reading = readStoredReading(row.readingJson)
      if (reading?.echo?.moodEntryId !== moodEntryId) continue
      if (stillQuotable(source, reading.echo.text)) continue
      const unquoted = withoutEcho(reading)
      await this.insightItemRepository.update({
        where: { id: row.id },
        data: {
          readingJson: unquoted as unknown as Prisma.InputJsonValue,
          body: composeReadingBody(unquoted, normalizeLocale(row.locale)),
        },
      })
      released += 1
    }

    if (released > 0) {
      log?.info({ event: 'ai.reading.echo_released', moodEntryId, released }, 'A quoted sentence left the readings that showed it')
    }
    return released
  }
}
