import type { Models } from '@tides/models'
import { FLAG_REGISTRY, flagSource } from '../../../services/flags/registry'

export class GetFlagsUseCase {
  execute = (now: Date = new Date()): Models.AdminFlags => ({
    asOf: now.toISOString(),
    flags: FLAG_REGISTRY.map((definition) => {
      const { source, sourceNote } = flagSource(definition)
      return {
        key: definition.key,
        env: definition.env,
        type: definition.type,
        default: definition.default,
        effective: definition.effective(),
        source,
        ...(sourceNote === null ? {} : { sourceNote }),
        class: definition.class,
        meaning: definition.meaning,
        lockedReason: definition.lockedReason,
      }
    }),
  })
}
