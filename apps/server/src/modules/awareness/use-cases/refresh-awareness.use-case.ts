import type { FastifyBaseLogger } from 'fastify'
import {
  dayKeyToEpochDay,
  deriveHypotheses,
  type AwarenessEvent,
  type AwarenessRepository,
  type Hypothesis,
} from '@tides/awareness-engine'
import { awarenessConfig } from '../../../services/awareness/config'
import { observeAwareness } from '../observe-awareness'
import { awarenessLookbackStart, loadAwarenessEvents } from '../repositories/awareness-events.repository'
import { PrismaAwarenessRepository } from '../repositories/awareness.repository'
import {
  PrismaAwarenessRetentionRepository,
  type AwarenessRetentionStore,
} from '../repositories/awareness-retention.repository'
import { PrismaAwarenessStateRepository, type AwarenessStateStore } from '../repositories/awareness-state.repository'
import { PrismaAwarenessConsentRepository, type AwarenessConsentStore } from '../repositories/awareness-consent.repository'
import { stableJson } from '../stable-json'
import { runAwarenessTransaction } from '../repositories/awareness-transaction.repository'
import { PruneAwarenessUseCase } from './prune-awareness.use-case'

export const ASSOCIATION_EVERY_N_DAYS = 7

export type RefreshAwarenessDeps = {
  readonly repository: AwarenessRepository
  readonly states: AwarenessStateStore
  readonly consents: AwarenessConsentStore
  readonly retention: AwarenessRetentionStore
  readonly featureEnabled: () => boolean
  readonly loadEvents: (userId: string, since: Date) => Promise<{ events: AwarenessEvent[] }>
  readonly now: () => Date
}

export type RefreshAwarenessInput = {
  readonly userId: string
  readonly localDay: string
  readonly log?: FastifyBaseLogger | undefined
}

const defaultDeps = (): RefreshAwarenessDeps => ({
  repository: new PrismaAwarenessRepository(),
  states: new PrismaAwarenessStateRepository(),
  consents: new PrismaAwarenessConsentRepository(),
  retention: new PrismaAwarenessRetentionRepository(),
  featureEnabled: awarenessConfig.enabled,
  loadEvents: loadAwarenessEvents,
  now: () => new Date(),
})

export const refreshLocalDayOf = (entry: { readonly localDayKey?: string | null; readonly capturedAt: Date }): string =>
  entry.localDayKey ?? entry.capturedAt.toISOString().slice(0, 10)

const localDayOf = (event: AwarenessEvent): string => event.localDay ?? event.at.slice(0, 10)

const isAssociationRunDue = (localDay: string, lastRunDay: string | null): boolean => {
  if (lastRunDay === null) return true
  const daysSinceRun = dayKeyToEpochDay(localDay) - dayKeyToEpochDay(lastRunDay)
  return !Number.isFinite(daysSinceRun) || daysSinceRun >= ASSOCIATION_EVERY_N_DAYS
}

const changedRecords = (previous: readonly Hypothesis[], next: readonly Hypothesis[]): Hypothesis[] => {
  const previousById = new Map(previous.map((hypothesis) => [hypothesis.id, stableJson(hypothesis)]))
  return next.filter((hypothesis) => previousById.get(hypothesis.id) !== stableJson(hypothesis))
}

export class RefreshAwarenessUseCase {
  private readonly deps: RefreshAwarenessDeps
  private readonly transactional: boolean

  constructor(deps?: RefreshAwarenessDeps) {
    this.deps = deps ?? defaultDeps()
    this.transactional = deps === undefined
  }

  execute = async ({ userId, localDay, log }: RefreshAwarenessInput): Promise<void> => {
    try {
      if (this.transactional) {
        await runAwarenessTransaction(userId, (stores) =>
          new RefreshAwarenessUseCase({ ...this.deps, ...stores }).refresh({ userId, localDay, log }),
        )
        return
      }
      await this.refresh({ userId, localDay, log })
    } catch (err) {
      log?.error({ err }, '[awareness:refresh] failed')
    }
  }

  private refresh = async ({ userId, localDay, log }: RefreshAwarenessInput): Promise<void> => {
    const { repository, states } = this.deps
    await this.prune(userId, log)
    if (!this.deps.featureEnabled()) return
    const now = this.deps.now()
    if (!(await this.deps.consents.isEffective(userId, now))) return
    const state = await states.load(userId)
    const { events } = await this.deps.loadEvents(userId, awarenessLookbackStart(now))
    if (events.length === 0) return

    const [previous, claims] = await Promise.all([repository.loadHypotheses(userId), repository.loadClaims(userId)])
    const associationsDue = isAssociationRunDue(localDay, state?.associationsRunDay ?? null)
    const asOf = now.toISOString()
    const { observations, evaluatedKinds } = observeAwareness({
      events,
      asOf,
      seed: `awareness:${userId}`,
      includeAssociations: associationsDue,
    })
    const { hypotheses } = deriveHypotheses({
      observations,
      previous,
      claims,
      asOf,
      asOfDay: localDay,
      activeDays: [...new Set(events.map(localDayOf))].sort(),
      evaluatedKinds,
    })

    const upserted = changedRecords(previous, hypotheses)
    if (upserted.length > 0) await repository.saveHypotheses(userId, { upserted, removedIds: [] })
    if (associationsDue) await states.save(userId, { associationsRunDay: localDay })
  }

  private prune = async (userId: string, log: FastifyBaseLogger | undefined): Promise<void> => {
    try {
      await new PruneAwarenessUseCase(this.deps).execute(userId)
    } catch (err) {
      log?.error({ err }, '[awareness:prune] failed')
    }
  }
}
