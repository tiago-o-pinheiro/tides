import { randomUUID } from 'node:crypto'
import { StatusCodes } from 'http-status-codes'
import { applyClaims, foldClaims, type Hypothesis, type HypothesisClaim } from '@tides/awareness-engine'
import { type Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { assertLocalDay } from '../assert-local-day'
import {
  buildAwarenessView,
  emptyAwarenessView,
  defaultAwarenessViewDeps,
  isAwarenessActiveFor,
  type AwarenessViewDeps,
} from '../build-awareness-view'
import { PrismaAwarenessRepository } from '../repositories/awareness.repository'
import { PrismaAwarenessStateRepository } from '../repositories/awareness-state.repository'
import { stableJson } from '../stable-json'
import { runAwarenessTransaction } from '../repositories/awareness-transaction.repository'

const isNewer = (candidate: Hypothesis, held: Hypothesis): boolean => {
  const byTime = Date.parse(candidate.recordedAt) - Date.parse(held.recordedAt)
  if (byTime !== 0 && !Number.isNaN(byTime)) return byTime > 0
  return candidate.id > held.id
}

const newestRecordOf = (hypotheses: readonly Hypothesis[], key: string): Hypothesis | null =>
  hypotheses
    .filter((hypothesis) => hypothesis.key === key)
    .reduce<Hypothesis | null>((newest, hypothesis) => (newest === null || isNewer(hypothesis, newest) ? hypothesis : newest), null)

const nextClaimAt = (claims: readonly HypothesisClaim[], key: string, now: Date): string => {
  const latestForKey = claims
    .filter((claim) => claim.hypothesisKey === key)
    .map((claim) => Date.parse(claim.at))
    .filter((time) => !Number.isNaN(time))
    .reduce((latest, time) => Math.max(latest, time), Number.NEGATIVE_INFINITY)
  return new Date(Math.max(now.getTime(), latestForKey + 1)).toISOString()
}

export class PostAwarenessClaimUseCase {
  private readonly transactional: boolean
  private readonly deps: AwarenessViewDeps

  constructor(deps?: AwarenessViewDeps) {
    this.transactional = deps === undefined
    this.deps = deps ?? defaultAwarenessViewDeps(new PrismaAwarenessRepository(), new PrismaAwarenessStateRepository())
  }

  execute = async (
    userId: string,
    input: Models.AwarenessClaimInput,
    localDay: string,
  ): Promise<Models.AwarenessView> => {
    assertLocalDay(localDay, this.deps.now())
    if (this.transactional) {
      return runAwarenessTransaction(userId, (stores) =>
        new PostAwarenessClaimUseCase({ ...this.deps, ...stores }).execute(userId, input, localDay),
      )
    }
    if (!(await isAwarenessActiveFor(this.deps, userId))) return emptyAwarenessView(this.deps, userId)
    const { repository } = this.deps
    const [hypotheses, claims] = await Promise.all([repository.loadHypotheses(userId), repository.loadClaims(userId)])
    const newest = newestRecordOf(hypotheses, input.key)
    if (newest === null) {
      throw new DomainError({
        code: 'NOT_FOUND',
        message: 'No such impression.',
        statusCode: StatusCodes.NOT_FOUND,
      })
    }

    const current = foldClaims(claims, input.key)
    const isNoOp =
      (input.verdict === 'undo' && current.verdict === 'none') ||
      (input.verdict !== 'undo' && current.verdict === input.verdict)

    if (!isNoOp) {
      const replacesOpposite = input.verdict !== 'undo' && current.verdict !== 'none'
      const appended: HypothesisClaim[] = []
      const append = (verdict: Models.AwarenessClaimInput['verdict']): void => {
        appended.push({
          id: randomUUID(),
          hypothesisKey: input.key,
          verdict,
          at: nextClaimAt([...claims, ...appended], input.key, this.deps.now()),
          actor: 'user',
        })
      }
      if (replacesOpposite) append('undo')
      append(input.verdict)
      for (const claim of appended) await repository.appendClaim(userId, claim)
      await this.deps.opportunities.markActed(userId, { type: 'echoes_card', key: input.key, localDay })
      const settled = applyClaims(newest, [...claims, ...appended])
      const standingChanged =
        settled.status !== newest.status || stableJson(settled.confidence) !== stableJson(newest.confidence)
      if (standingChanged) await repository.saveHypotheses(userId, { upserted: [settled], removedIds: [] })
    }

    return buildAwarenessView(this.deps, userId, localDay)
  }
}
