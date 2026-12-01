import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const ClientSightingInclude = {} as const

export class ClientSightingRepository extends EntityRepository<
  'clientSighting',
  typeof ClientSightingInclude
> {
  constructor() {
    super('clientSighting', ClientSightingInclude)
  }
}
