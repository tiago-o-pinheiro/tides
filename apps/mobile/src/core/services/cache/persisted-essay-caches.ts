import { type Models } from '@tides/models'
import { createPersistedCache, userKey } from './persisted-cache-core'

export type PersistedEssayCatalog = {
  userId: string
  locale: string
  essays: Models.Essay[]
}

export type PersistedEssayStates = {
  userId: string
  states: Models.EssayState[]
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null

const isMoment = (value: unknown): boolean => value === null || typeof value === 'string'

const isEssay = (value: unknown): value is Models.Essay =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.title === 'string' &&
  typeof value.body === 'string' &&
  Array.isArray(value.tags) &&
  value.tags.every((tag) => typeof tag === 'string')

const isEssayState = (value: unknown): value is Models.EssayState =>
  isRecord(value) &&
  typeof value.essayId === 'string' &&
  isMoment(value.pinnedAt) &&
  isMoment(value.dismissedAt) &&
  isMoment(value.releasedAt)

const isPersistedEssayCatalog = (data: unknown): data is PersistedEssayCatalog =>
  isRecord(data) &&
  typeof data.userId === 'string' &&
  typeof data.locale === 'string' &&
  Array.isArray(data.essays) &&
  data.essays.every(isEssay)

const isPersistedEssayStates = (data: unknown): data is PersistedEssayStates =>
  isRecord(data) &&
  typeof data.userId === 'string' &&
  Array.isArray(data.states) &&
  data.states.every(isEssayState)

export const essayCatalogCache = createPersistedCache<PersistedEssayCatalog>({
  storageKey: userKey('tides.cache.essayCatalog.v1'),
  version: 1,
  validate: isPersistedEssayCatalog,
})

export const essayStatesCache = createPersistedCache<PersistedEssayStates>({
  storageKey: userKey('tides.cache.essayStates.v2'),
  version: 2,
  validate: isPersistedEssayStates,
})
