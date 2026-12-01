import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const EmailAuthTokenInclude = {} as const

export class EmailAuthTokenRepository extends EntityRepository<
  'emailAuthToken',
  typeof EmailAuthTokenInclude
> {
  constructor() {
    super('emailAuthToken', EmailAuthTokenInclude)
  }
}
