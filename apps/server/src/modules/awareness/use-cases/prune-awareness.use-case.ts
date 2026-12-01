import { awarenessLookbackStart } from '../repositories/awareness-events.repository'
import { PrismaAwarenessRetentionRepository, type AwarenessRetentionStore } from '../repositories/awareness-retention.repository'

export type PruneAwarenessDeps = {
  readonly retention: AwarenessRetentionStore
  readonly now: () => Date
}

export class PruneAwarenessUseCase {
  constructor(
    private readonly deps: PruneAwarenessDeps = {
      retention: new PrismaAwarenessRetentionRepository(),
      now: () => new Date(),
    },
  ) {}

  execute = async (userId: string): Promise<void> => {
    await this.deps.retention.pruneClosedBefore(userId, awarenessLookbackStart(this.deps.now()))
    await this.deps.retention.pruneOrphanedClaims(userId)
  }
}
