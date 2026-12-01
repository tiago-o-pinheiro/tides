import { getQueryData, setQueryData, type QueryKey } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { essayCatalogCache, essayStatesCache } from '../../../../core/services/cache'

export const essayCatalogKey = (userId: string, locale: string): QueryKey => [
  'essays',
  'catalog',
  userId,
  locale,
]

export const essayStatesKey = (userId: string): QueryKey => ['essays', 'state', userId]

export const readCachedCatalog = (userId: string, locale: string): Models.Essay[] | null => {
  const cached = essayCatalogCache.read()
  return cached !== null && cached.userId === userId && cached.locale === locale
    ? cached.essays
    : null
}

export const writeCatalog = (userId: string, locale: string, essays: Models.Essay[]): void => {
  essayCatalogCache.write({ userId, locale, essays })
}

export const readCachedStates = (userId: string): Models.EssayState[] | null => {
  const cached = essayStatesCache.read()
  return cached !== null && cached.userId === userId ? cached.states : null
}

export const readEssayStates = (userId: string): Models.EssayState[] =>
  getQueryData<Models.EssayState[]>(essayStatesKey(userId)) ?? readCachedStates(userId) ?? []

export const writeEssayStates = (userId: string, states: Models.EssayState[]): void => {
  setQueryData(essayStatesKey(userId), states)
  essayStatesCache.write({ userId, states })
}
