import { Models } from '@tides/models'
import { OpenThreadsRepository } from '../repositories/open-threads.repository'
import { hygienicLabel } from '../../insights/use-cases/select-memory-thread-card.use-case'

export class GetOpenThreadsUseCase {
  private readonly repository = new OpenThreadsRepository()

  execute = async (userId: string, limit = 2, now: Date = new Date()): Promise<Models.OpenThreads> => {
    const since = new Date(now.getTime() - Models.KEPT_THREAD_FADE_DAYS * 86400000)
    const rows = await this.repository.list(userId, since, now)
    const items = rows.flatMap((row): Models.OpenThread[] => {
      const label = hygienicLabel(row.label)
      return label === null ? [] : [{ ...row, label, capturedAt: row.capturedAt.toISOString() }]
    })
    return { items: items.slice(0, Math.min(2, Math.max(1, limit))), nextCursor: null }
  }
}
