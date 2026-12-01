import { createPersistedCache, getPersistedCacheUserId, userKey } from './persisted-cache-core'

export type KeptDreamWords = {
  dayKey: string
  note: string
  keptAt: string
}

export type KeptDreamWordsById = Record<string, KeptDreamWords>

export type KeptDreamWordsOnNight = {
  note: string
  ids: readonly string[]
  records: KeptDreamWordsById
}

type DreamWordsToKeep = {
  id: string
  userId: string
  dayKey: string
  note: string
}

const KEPT_DREAM_WORDS_JOIN = '\n\n'

const isKeptDreamWords = (value: unknown): value is KeptDreamWords => {
  if (!value || typeof value !== 'object') return false
  const kept = value as Record<string, unknown>
  return typeof kept.dayKey === 'string' && typeof kept.note === 'string' && typeof kept.keptAt === 'string'
}

const isKeptDreamWordsById = (value: unknown): value is KeptDreamWordsById =>
  !!value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(isKeptDreamWords)

export const dreamWordsCache = createPersistedCache<KeptDreamWordsById>({
  storageKey: userKey('tides.cache.dreamWords.v1'),
  version: 1,
  validate: isKeptDreamWordsById,
})

const listeners = new Set<() => void>()

const notifyDreamWordsChanged = (): void => {
  for (const listener of listeners) listener()
}

export const subscribeDreamWords = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const readDreamWords = (): KeptDreamWordsById | null => dreamWordsCache.read()

let pendingChange: Promise<unknown> = Promise.resolve()

const changeDreamWords = (
  change: (kept: KeptDreamWordsById) => KeptDreamWordsById | null,
  ownerId?: string,
): Promise<boolean> => {
  const settled = pendingChange.then(async () => {
    if (ownerId !== undefined && getPersistedCacheUserId() !== ownerId) return false
    const changed = change(dreamWordsCache.read() ?? {})
    if (changed === null) return false
    return dreamWordsCache.writeDurable(changed)
  })
  pendingChange = settled.catch(() => false)
  return settled
}

export const keepDreamWordsAside = async ({ id, userId, dayKey, note }: DreamWordsToKeep): Promise<boolean> => {
  if (!dreamWordsCache.isHydrated() || getPersistedCacheUserId() !== userId) return false
  const stored = await changeDreamWords(
    (kept) => ({ ...kept, [id]: { dayKey, note, keptAt: kept[id]?.keptAt ?? new Date().toISOString() } }),
    userId,
  )
  if (stored) notifyDreamWordsChanged()
  return stored
}

export const dreamWordsOn = (kept: KeptDreamWordsById | null, dayKey: string): KeptDreamWordsOnNight | null => {
  if (!kept) return null
  const onNight = Object.entries(kept)
    .filter(([, words]) => words.dayKey === dayKey)
    .sort(([, a], [, b]) => a.keptAt.localeCompare(b.keptAt))
  if (onNight.length === 0) return null
  return {
    note: onNight.map(([, words]) => words.note).join(KEPT_DREAM_WORDS_JOIN),
    ids: onNight.map(([id]) => id),
    records: Object.fromEntries(onNight),
  }
}

export const discardDreamWords = async (ids: readonly string[]): Promise<boolean> => {
  const ownerId = getPersistedCacheUserId()
  if (ownerId === null) return false
  const discarded = await changeDreamWords(
    (kept) =>
      ids.some((id) => id in kept) ? Object.fromEntries(Object.entries(kept).filter(([id]) => !ids.includes(id))) : null,
    ownerId,
  )
  if (discarded) notifyDreamWordsChanged()
  return discarded
}

export const restoreDreamWords = async (records: KeptDreamWordsById): Promise<boolean> => {
  const ownerId = getPersistedCacheUserId()
  if (ownerId === null) return false
  const restored = await changeDreamWords((kept) => ({ ...records, ...kept }), ownerId)
  if (restored) notifyDreamWordsChanged()
  return restored
}
