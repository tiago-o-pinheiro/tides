import type { FastifyBaseLogger } from 'fastify'
import { type Models } from '@tides/models'
import { assertLocalDay } from '../assert-local-day'
import { buildAwarenessView, defaultAwarenessViewDeps, type AwarenessViewDeps } from '../build-awareness-view'
import { PrismaAwarenessRepository } from '../repositories/awareness.repository'
import { PrismaAwarenessRetentionRepository, type AwarenessRetentionStore } from '../repositories/awareness-retention.repository'
import { PrismaAwarenessStateRepository } from '../repositories/awareness-state.repository'
import { runAwarenessTransaction } from '../repositories/awareness-transaction.repository'
import { PruneAwarenessUseCase } from './prune-awareness.use-case'

export class GetAwarenessViewUseCase {
  private readonly transactional: boolean
  private readonly deps: AwarenessViewDeps

  constructor(
    deps?: AwarenessViewDeps,
    private readonly retention: AwarenessRetentionStore = new PrismaAwarenessRetentionRepository(),
  ) {
    this.transactional = deps === undefined
    this.deps = deps ?? defaultAwarenessViewDeps(new PrismaAwarenessRepository(), new PrismaAwarenessStateRepository())
  }

  execute = async (userId: string, localDay: string, log?: FastifyBaseLogger): Promise<Models.AwarenessView> => {
    assertLocalDay(localDay, this.deps.now())
    if (this.transactional) {
      return runAwarenessTransaction(userId, (stores) =>
        new GetAwarenessViewUseCase({ ...this.deps, ...stores }, stores.retention).execute(userId, localDay, log),
      )
    }
    try {
      await new PruneAwarenessUseCase({ retention: this.retention, now: this.deps.now }).execute(userId)
    } catch (err) {
      log?.error({ err }, '[awareness:prune] failed')
    }
    return buildAwarenessView(this.deps, userId, localDay)
  }
}
