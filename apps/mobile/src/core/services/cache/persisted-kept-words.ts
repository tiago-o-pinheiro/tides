import { createPersistedCache, getPersistedCacheUserId, userKey } from './persisted-cache-core'

export type KeptMoment = {
  intensity: number
  descriptor: string
  moodSlot?: number
}

export type KeptWords = {
  from: string
  to: string
  note: string
  keptAt: string
  moment?: unknown
}

export type KeptWordsById = Record<string, KeptWords>

export type KeptWordsOnDay = {
  note: string
  ids: readonly string[]
  moment?: KeptMoment
}

type WordsToKeep = {
  id: string
  userId: string
  from: string
  to: string
  note: string
  moment?: KeptMoment
  supersedes?: readonly string[]
}

const KEPT_WORDS_JOIN = '\n\n'

const isWholeNumberIn = (value: unknown, lowest: number, highest: number): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= lowest && value <= highest

const isKeptMoment = (value: unknown): value is KeptMoment => {
  if (!value || typeof value !== 'object') return false
  const moment = value as Record<string, unknown>
  return (
    isWholeNumberIn(moment.intensity, 1, 5) &&
    typeof moment.descriptor === 'string' &&
    (moment.moodSlot === undefined || isWholeNumberIn(moment.moodSlot, 0, 4))
  )
}

const isKeptWords = (value: unknown): value is KeptWords => {
  if (!value || typeof value !== 'object') return false
  const kept = value as Record<string, unknown>
  return (
    typeof kept.from === 'string' &&
    typeof kept.to === 'string' &&
    typeof kept.note === 'string' &&
    typeof kept.keptAt === 'string'
  )
}

const isKeptWordsById = (value: unknown): value is KeptWordsById =>
  !!value && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every(isKeptWords)

export const keptWordsCache = createPersistedCache<KeptWordsById>({
  storageKey: userKey('tides.cache.keptWords.v1'),
  version: 1,
  validate: isKeptWordsById,
})

const listeners = new Set<() => void>()
let unannounced = false

const notifyKeptWordsChanged = (): void => {
  for (const listener of listeners) listener()
}

export const subscribeKeptWords = (listener: () => void): (() => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const readKeptWords = (): KeptWordsById | null => keptWordsCache.read()

export const takeKeptWordsAnnouncement = (): boolean => {
  const due = unannounced
  unannounced = false
  return due
}

let pendingChange: Promise<unknown> = Promise.resolve()

const changeKeptWords = (
  change: (kept: KeptWordsById) => KeptWordsById | null,
  ownerId?: string,
): Promise<boolean> => {
  const settled = pendingChange.then(async () => {
    if (ownerId !== undefined && getPersistedCacheUserId() !== ownerId) return false
    const changed = change(keptWordsCache.read() ?? {})
    if (changed === null) return false
    return keptWordsCache.writeDurable(changed)
  })
  pendingChange = settled.catch(() => false)
  return settled
}

const withoutWordsHeldIn = (kept: KeptWordsById, note: string, ids: readonly string[]): KeptWordsById =>
  Object.fromEntries(
    Object.entries(kept).filter(([id, words]) => !ids.includes(id) || !note.includes(words.note.trim())),
  )

export const keepWordsAside = async ({
  id,
  userId,
  from,
  to,
  note,
  moment,
  supersedes = [],
}: WordsToKeep): Promise<boolean> => {
  if (!keptWordsCache.isHydrated() || getPersistedCacheUserId() !== userId) return false
  const stored = await changeKeptWords(
    (kept) => ({
      ...withoutWordsHeldIn(kept, note, supersedes.filter((other) => other !== id)),
      [id]: { from, to, note, keptAt: kept[id]?.keptAt ?? new Date().toISOString(), ...(moment ? { moment } : {}) },
    }),
    userId,
  )
  if (stored) {
    unannounced = true
    notifyKeptWordsChanged()
  }
  return stored
}

export const keptWordsOn = (kept: KeptWordsById | null, capturedAt: string): KeptWordsOnDay | null => {
  if (!kept) return null
  const at = Date.parse(capturedAt)
  const onDay = Object.entries(kept)
    .filter(([, words]) => Date.parse(words.from) <= at && at < Date.parse(words.to))
    .sort(([, a], [, b]) => a.keptAt.localeCompare(b.keptAt))
  if (onDay.length === 0) return null
  const latestMoment = onDay.flatMap(([, words]) => (isKeptMoment(words.moment) ? [words.moment] : [])).at(-1)
  return {
    note: onDay.map(([, words]) => words.note).join(KEPT_WORDS_JOIN),
    ids: onDay.map(([id]) => id),
    ...(latestMoment ? { moment: latestMoment } : {}),
  }
}

export const discardKeptWords = async (ids: readonly string[]): Promise<boolean> => {
  const discarded = await changeKeptWords((kept) =>
    ids.some((id) => id in kept) ? Object.fromEntries(Object.entries(kept).filter(([id]) => !ids.includes(id))) : null,
  )
  if (discarded) notifyKeptWordsChanged()
  return discarded
}
