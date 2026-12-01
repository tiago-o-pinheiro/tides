import { EntityRepository } from '../../../core/entity-repository/entity.repository'

export const MoodEntryInclude = { weatherSnapshot: true } as const

export class MoodEntryRepository extends EntityRepository<'moodEntry', typeof MoodEntryInclude> {
  constructor() {
    super('moodEntry', MoodEntryInclude)
  }
}
