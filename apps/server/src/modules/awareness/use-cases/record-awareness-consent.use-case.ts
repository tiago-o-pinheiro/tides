import { StatusCodes } from 'http-status-codes'
import { type Models } from '@tides/models'
import { DomainError } from '../../../core/errors/domain-error'
import { awarenessConfig } from '../../../services/awareness/config'
import { isAwarenessOfferable } from '../adapters/awareness-consent.adapter'
import { emptyAwarenessView, isAwarenessActiveFor } from '../build-awareness-view'
import {
  PrismaAwarenessConsentRepository,
  type AwarenessConsentStore,
} from '../repositories/awareness-consent.repository'
import {
  PrismaAwarenessRetentionRepository,
  type AwarenessRetentionStore,
} from '../repositories/awareness-retention.repository'
import { runAwarenessTransaction } from '../repositories/awareness-transaction.repository'

export type RecordAwarenessConsentDeps = {
  readonly consents: AwarenessConsentStore
  readonly retention: AwarenessRetentionStore
  readonly featureEnabled: () => boolean
  readonly now: () => Date
}

const refuse = (code: string, message: string): DomainError =>
  new DomainError({ code, message, statusCode: StatusCodes.UNPROCESSABLE_ENTITY })

export class RecordAwarenessConsentUseCase {
  private readonly transactional: boolean
  private readonly deps: RecordAwarenessConsentDeps

  constructor(deps?: RecordAwarenessConsentDeps) {
    this.transactional = deps === undefined
    this.deps = deps ?? {
      consents: new PrismaAwarenessConsentRepository(),
      retention: new PrismaAwarenessRetentionRepository(),
      featureEnabled: awarenessConfig.enabled,
      now: () => new Date(),
    }
  }

  execute = async (userId: string, input: Models.AwarenessConsentInput): Promise<Models.AwarenessView> => {
    if (this.transactional) {
      return runAwarenessTransaction(userId, (stores) =>
        new RecordAwarenessConsentUseCase({ ...this.deps, ...stores }).execute(userId, input),
      )
    }
    if (input.decision === 'withdrawn') await this.withdraw(userId)
    else if (this.deps.featureEnabled()) {
      if (input.decision === 'granted') await this.grant(userId, input)
      else await this.deps.consents.markIntroShown(userId, this.deps.now())
    }
    return this.viewAfter(userId)
  }

  private grant = async (userId: string, input: Models.AwarenessConsentInput): Promise<void> => {
    const { consents, now } = this.deps
    const snapshot = await consents.read(userId)
    if (snapshot === null || !isAwarenessOfferable(snapshot, now())) {
      throw refuse('AWARENESS_NOT_OFFERABLE', 'This is not available for this account.')
    }
    const { consent } = snapshot
    const alreadyHeld =
      consent.standing === 'granted' && consent.version === input.version && consent.locale === input.locale
    if (alreadyHeld) return
    await consents.grant(userId, { version: input.version, locale: input.locale }, now())
  }

  private withdraw = async (userId: string): Promise<void> => {
    const snapshot = await this.deps.consents.read(userId)
    if (snapshot?.consent.standing !== 'granted') return
    await this.deps.consents.withdraw(userId, this.deps.now())
    await this.deps.retention.eraseAll(userId)
  }

  private viewAfter = async (userId: string): Promise<Models.AwarenessView> => {
    const view = await emptyAwarenessView(this.deps, userId)
    return { ...view, enabled: await isAwarenessActiveFor(this.deps, userId) }
  }
}
