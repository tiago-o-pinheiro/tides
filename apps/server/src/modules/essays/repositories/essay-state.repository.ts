import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const EssayStateInclude = {} as const

export class EssayStateRepository extends EntityRepository<'essayState', typeof EssayStateInclude> {
  constructor() {
    super('essayState', EssayStateInclude)
  }
}
