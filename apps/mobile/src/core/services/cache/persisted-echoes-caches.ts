import { Value } from '@sinclair/typebox/value'
import { Models } from '@tides/models'
import { createPersistedCache, userKey } from './persisted-cache-core'

export const echoesOverviewCache = createPersistedCache<Models.EchoesOverview>({
  storageKey: userKey('tides.cache.echoesOverview.v1'),
  version: 1,
  validate: (data): data is Models.EchoesOverview => Value.Check(Models.EchoesOverview, data),
})

export const openThreadsCache = createPersistedCache<Models.OpenThreads>({
  storageKey: userKey('tides.cache.openThreads.v1'),
  version: 1,
  validate: (data): data is Models.OpenThreads => Value.Check(Models.OpenThreads, data),
})
