import { getQueryData, invalidateQueries } from '@tides/react-kit'
import { type Models } from '@tides/models'
import { dayExtrasKey } from '../components/day-page/lib/day-extras-cache'
import { invalidateEchoes } from '../echoes/hooks/echoes-query-keys'
import { keptThreadKey } from './kept-thread-cache'

export type ResumingThread = {
  threadId: string
  label: string
  sourceEntryId?: string
}

export const invalidateResumedThread = (userId: string, threadId: string, sourceEntryId?: string): void => {
  const key = keptThreadKey(userId)
  const kept = sourceEntryId === undefined ? getQueryData<Models.KeptThread | null>(key) : undefined
  const source = sourceEntryId ?? (kept?.id === threadId ? kept.sourceEntryId : undefined)
  invalidateEchoes(userId)
  invalidateQueries(source === undefined ? ['day-extras'] : dayExtrasKey(source))
}
