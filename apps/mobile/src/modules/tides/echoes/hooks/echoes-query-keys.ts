import { invalidateQueries } from '@tides/react-kit'
import { keptThreadKey } from '../../lib/kept-thread-cache'

export const echoesOverviewKey = (userId: string) => ['echoes-overview', userId] as const
export const openThreadsKey = (userId: string) => ['open-threads', userId] as const

export const invalidateEchoesReads = (userId: string): void => {
  invalidateQueries(echoesOverviewKey(userId))
  invalidateQueries(openThreadsKey(userId))
}

export const invalidateEchoes = (userId: string): void => {
  invalidateEchoesReads(userId)
  invalidateQueries(keptThreadKey(userId))
  invalidateQueries(['mood-entries', userId])
}
