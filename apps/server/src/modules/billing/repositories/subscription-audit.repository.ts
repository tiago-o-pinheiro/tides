import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const SubscriptionAuditInclude = {} as const

export class SubscriptionAuditRepository extends EntityRepository<
  'subscriptionAudit',
  typeof SubscriptionAuditInclude
> {
  constructor() {
    super('subscriptionAudit', SubscriptionAuditInclude)
  }
}
