import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const UserInclude = {} as const

export class UserRepository extends EntityRepository<'user', typeof UserInclude> {
  constructor() {
    super('user', UserInclude)
  }
}
