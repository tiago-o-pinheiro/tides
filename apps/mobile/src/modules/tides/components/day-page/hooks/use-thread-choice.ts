import { useCallback } from 'react'
import { type Models } from '@tides/models'
import { getQueryData } from '@tides/react-kit'
import { apiClient, useAuth } from '../../../../../core/services/auth'
import { useHaze } from '../../../../../common/components/haze-host'
import { useTranslate } from '../../../../language'
import { dayExtrasKey, patchDayExtras } from '../lib/day-extras-cache'
import { invalidateEchoes } from '../../../echoes/hooks/echoes-query-keys'

type ThreadChoice = 'keep' | 'decline'

const THREAD_STATE_OF_CHOICE = { keep: 'kept', decline: 'declined' } as const

export const useThreadChoice = (entryId: string) => {
  const haze = useHaze()
  const t = useTranslate()
  const { user } = useAuth()
  const userId = user?.id ?? null

  const choose = useCallback(
    async (choice: ThreadChoice): Promise<Models.ThreadOffer | null> => {
      const previous = getQueryData<Models.DayExtras>(dayExtrasKey(entryId))?.thread ?? null
      patchDayExtras(entryId, (extras) => ({
        ...extras,
        thread: extras.thread === null ? null : { ...extras.thread, state: THREAD_STATE_OF_CHOICE[choice] },
      }))
      try {
        const offer = await apiClient.put<Models.ThreadOffer, Models.SetThreadChoiceInput>(
          `/mood-entries/${encodeURIComponent(entryId)}/thread`,
          { choice },
        )
        patchDayExtras(entryId, (extras) => ({ ...extras, thread: offer }))
        if (userId !== null) invalidateEchoes(userId)
        return offer
      } catch {
        patchDayExtras(entryId, (extras) => ({ ...extras, thread: previous }))
        haze.show({ message: t('day.thread.failed.haze'), tone: 'unmet', dedupeKey: 'day.thread.failed' })
        return null
      }
    },
    [entryId, haze, t, userId],
  )

  const resume = useCallback(() => choose('keep'), [choose])
  const keep = useCallback(async () => (await choose('keep')) !== null, [choose])
  const decline = useCallback(async () => (await choose('decline')) !== null, [choose])

  const drop = useCallback(async (): Promise<boolean> => {
    const previous = getQueryData<Models.DayExtras>(dayExtrasKey(entryId))?.thread ?? null
    patchDayExtras(entryId, (extras) => ({ ...extras, thread: null }))
    try {
      await apiClient.delete<void>(`/mood-entries/${encodeURIComponent(entryId)}/thread`)
      if (userId !== null) invalidateEchoes(userId)
      return true
    } catch {
      patchDayExtras(entryId, (extras) => ({ ...extras, thread: previous }))
      haze.show({ message: t('day.thread.failed.haze'), tone: 'unmet', dedupeKey: 'day.thread.failed' })
      return false
    }
  }, [entryId, userId, haze, t])

  return { keep, decline, drop, resume } as const
}
