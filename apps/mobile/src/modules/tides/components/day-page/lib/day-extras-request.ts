import { type Models } from '@tides/models'
import { getQueryData } from '@tides/react-kit'
import { apiClient } from '../../../../../core/services/auth'
import { dayExtrasKey } from './day-extras-cache'

const requests = new Map<string, Set<AbortController>>()
const pendingReplies = new Set<string>()

export const isReplyRequestPending = (entryId: string): boolean => pendingReplies.has(entryId)

export const beginReplyRequest = (entryId: string): void => {
  pendingReplies.add(entryId)
  for (const request of requests.get(entryId) ?? []) request.abort()
}

export const endReplyRequest = (entryId: string): void => {
  pendingReplies.delete(entryId)
}

export const fetchDayExtras = async (entryId: string): Promise<Models.DayExtras> => {
  const cached = getQueryData<Models.DayExtras>(dayExtrasKey(entryId))
  if (pendingReplies.has(entryId) && cached !== undefined) return cached

  const controller = new AbortController()
  const active = requests.get(entryId) ?? new Set<AbortController>()
  active.add(controller)
  requests.set(entryId, active)
  try {
    return await apiClient.get<Models.DayExtras>(`/mood-entries/${encodeURIComponent(entryId)}/day`, {
      signal: controller.signal,
    })
  } finally {
    active.delete(controller)
    if (active.size === 0) requests.delete(entryId)
  }
}
