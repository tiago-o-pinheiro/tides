import { type Models } from '@tides/models'
import { awarenessConfig } from '../../../services/awareness/config'
import { emptyAwarenessView, isAwarenessActiveFor } from '../build-awareness-view'
import { PrismaAwarenessConsentRepository, type AwarenessConsentStore } from '../repositories/awareness-consent.repository'
import { PrismaAwarenessRetentionRepository, type AwarenessRetentionStore } from '../repositories/awareness-retention.repository'
import { runAwarenessTransaction } from '../repositories/awareness-transaction.repository'

export type EraseAwarenessDeps = {
  readonly retention: AwarenessRetentionStore
  readonly consents: AwarenessConsentStore
  readonly featureEnabled: () => boolean
  readonly now: () => Date
}

type EraseDeps = Omit<EraseAwarenessDeps, 'now'> & { readonly now?: () => Date }

export class EraseAwarenessUseCase {
  private readonly transactional: boolean
  private readonly deps: EraseDeps

  constructor(deps?: EraseDeps) {
    this.transactional = deps === undefined
    this.deps = deps ?? {
      retention: new PrismaAwarenessRetentionRepository(),
      consents: new PrismaAwarenessConsentRepository(),
      featureEnabled: awarenessConfig.enabled,
    }
  }

  execute = async (userId: string): Promise<Models.AwarenessView> => {
    if (this.transactional) {
      return runAwarenessTransaction(userId, (stores) =>
        new EraseAwarenessUseCase({ ...this.deps, ...stores }).execute(userId),
      )
    }
    await this.deps.retention.eraseAll(userId)
    const viewDeps = { ...this.deps, now: this.deps.now ?? (() => new Date()) }
    const view = await emptyAwarenessView(viewDeps, userId)
    return { ...view, enabled: await isAwarenessActiveFor(viewDeps, userId) }
  }
}
