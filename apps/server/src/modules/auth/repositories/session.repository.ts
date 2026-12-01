import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const SessionInclude = {} as const

export class SessionRepository extends EntityRepository<'session', typeof SessionInclude> {
  constructor() {
    super('session', SessionInclude)
  }
}
