import type { Models } from '@tides/models'
import { EchoesOverviewRepository, summaryOf } from '../repositories/echoes-overview.repository'

export class GetEchoesOverviewUseCase {
  private readonly repository = new EchoesOverviewRepository()

  execute = async (userId: string): Promise<Models.EchoesOverview> => {
    const [themes, people, places, firstDayKey] = await Promise.all([
      this.repository.latestForKind(userId, 'theme', 6),
      this.repository.latestForKind(userId, 'person', 8),
      this.repository.latestForKind(userId, 'place', 8),
      this.repository.firstDayKey(userId),
    ])
    return {
      themes: themes.map((row) => ({
        label: summaryOf(row),
        span: row.span,
        capturedAt: row.capturedAt.toISOString(),
        source: {
          kind: row.sourceKind ?? 'day',
          id: row.sourceId ?? row.moodEntryId,
          localDayKey: row.localDayKey,
        },
      })),
      people: people.map(summaryOf),
      places: places.map(summaryOf),
      firstDayKey,
    }
  }
}
