import { useEffect, useRef } from 'react'
import { type Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { useAppActive } from '../../../../../common/components/ambient-motion/hooks/use-app-active'
import { dayExtrasKey } from '../lib/day-extras-cache'
import { fetchDayExtras, isReplyRequestPending } from '../lib/day-extras-request'
import { isPendingEntryId } from '../lib/is-pending-entry'

const REPLY_POLL_INTERVAL_MS = 5_000
const REPLY_WAIT_LIMIT_MS = 75_000

type UseDayExtrasArgs = {
  entryId: string | null
  readingArrived: boolean
}

export const useDayExtras = ({ entryId, readingArrived }: UseDayExtrasArgs) => {
  const fetchId = entryId !== null && !isPendingEntryId(entryId) ? entryId : null

  const query = useQuery<Models.DayExtras | null>({
    queryKey: dayExtrasKey(fetchId ?? 'none'),
    enabled: fetchId !== null,
    queryFn: async () => fetchId === null ? null : await fetchDayExtras(fetchId),
  })
  const { refetch } = query

  const readingArrivedBefore = useRef(readingArrived)
  useEffect(() => {
    const arrivedNow = readingArrived && !readingArrivedBefore.current
    readingArrivedBefore.current = readingArrived
    if (arrivedNow && fetchId !== null) void refetch()
  }, [readingArrived, fetchId, refetch])

  const active = useAppActive()
  const wasActive = useRef(active)
  useEffect(() => {
    const becameActive = active && !wasActive.current
    wasActive.current = active
    if (becameActive && fetchId !== null) void refetch()
  }, [active, fetchId, refetch])

  const waitingTurns = query.data?.replies.filter((reply) => reply.answer === null).map((reply) => reply.turn).join(',') ?? ''
  const waiting = useRef<{ entryId: string; turns: string; since: number } | null>(null)
  useEffect(() => {
    if (fetchId === null || waitingTurns === '') {
      waiting.current = null
      return
    }
    if (waiting.current?.entryId !== fetchId || waiting.current.turns !== waitingTurns) {
      waiting.current = { entryId: fetchId, turns: waitingTurns, since: Date.now() }
    }
    const deadline = waiting.current.since + REPLY_WAIT_LIMIT_MS
    if (!active || Date.now() >= deadline) return
    let fetching = false
    let timer: ReturnType<typeof setTimeout>
    const poll = () => {
      if (Date.now() <= deadline && !fetching && !isReplyRequestPending(fetchId)) {
        fetching = true
        void refetch().finally(() => { fetching = false })
      }
      const remaining = deadline - Date.now()
      if (remaining > 0) timer = setTimeout(poll, Math.min(REPLY_POLL_INTERVAL_MS, remaining))
    }
    timer = setTimeout(poll, Math.min(REPLY_POLL_INTERVAL_MS, deadline - Date.now()))
    return () => clearTimeout(timer)
  }, [fetchId, waitingTurns, active, refetch])

  const settled = fetchId === null || query.data !== undefined || query.isError
  return { extras: query.data ?? null, settled, refetch } as const
}
