import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const GlimpseEventInclude = {} as const

export class GlimpseEventRepository extends EntityRepository<
  'glimpseEvent',
  typeof GlimpseEventInclude
> {
  constructor() {
    super('glimpseEvent', GlimpseEventInclude)
  }
}
