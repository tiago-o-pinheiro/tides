import { getQueryData, setQueryData, type QueryKey } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { authStore } from '../../../core/services/auth'
import { dreamsCache } from '../../../core/services/cache'

export const PENDING_DREAM_PREFIX = 'pending:'

export const isPendingDreamId = (id: string): boolean => id.startsWith(PENDING_DREAM_PREFIX)

export const dreamsKey = (userId: string): QueryKey => ['dreams', userId]

export const todayDreamKey = (userId: string, dayKey: string): QueryKey => [
  'dreams',
  userId,
  'day',
  dayKey,
]

const currentUserId = (): string | null => authStore.getState().user?.id ?? null

const newestDayFirst = (dreams: readonly Models.DreamEntry[]): Models.DreamEntry[] =>
  [...dreams].sort((a, b) => b.localDayKey.localeCompare(a.localDayKey))

export const readDreamList = (): Models.DreamEntry[] => {
  const userId = currentUserId()
  if (userId === null) return []
  return getQueryData<Models.DreamEntry[]>(dreamsKey(userId)) ?? dreamsCache.read() ?? []
}

const writeDreamList = (next: readonly Models.DreamEntry[]): Models.DreamEntry[] => {
  const userId = currentUserId()
  const sorted = newestDayFirst(next)
  if (userId === null) return sorted
  setQueryData(dreamsKey(userId), sorted)
  dreamsCache.write(sorted)
  return sorted
}

export const mergeDreams = (
  kept: readonly Models.DreamEntry[],
  incoming: readonly Models.DreamEntry[],
): Models.DreamEntry[] => {
  const byDay = new Map<string, Models.DreamEntry>()
  for (const dream of kept) byDay.set(dream.localDayKey, dream)
  for (const dream of incoming) byDay.set(dream.localDayKey, dream)
  return newestDayFirst([...byDay.values()])
}

export const rememberDreams = (incoming: readonly Models.DreamEntry[]): Models.DreamEntry[] =>
  writeDreamList(mergeDreams(readDreamList(), incoming))

export const keepDream = (dream: Models.DreamEntry): void => {
  rememberDreams([dream])
  const userId = currentUserId()
  if (userId !== null) setQueryData(todayDreamKey(userId, dream.localDayKey), dream)
}

export const forgetPendingDream = (pendingId: string): void => {
  const current = readDreamList()
  const forgotten = current.find((dream) => dream.id === pendingId)
  if (!forgotten) return
  writeDreamList(current.filter((dream) => dream.id !== pendingId))
  const userId = currentUserId()
  if (userId !== null) setQueryData(todayDreamKey(userId, forgotten.localDayKey), null)
}

export const dreamOnDay = (dayKey: string): Models.DreamEntry | null =>
  readDreamList().find((dream) => dream.localDayKey === dayKey) ?? null
