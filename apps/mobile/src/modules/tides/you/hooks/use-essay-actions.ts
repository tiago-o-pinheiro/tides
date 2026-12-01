import { useCallback } from 'react'
import { usePlatformFeature } from '@tides/ui'
import { useHaze } from '../../../../common/components'
import { useAuth } from '../../../../core/services/auth'
import { useTranslate } from '../../../language'
import { type EssayAction } from '../lib/essay-state-transitions'
import { runEssayAction } from '../lib/run-essay-action'

const FAILURE_DEDUPE_KEY = 'you.essay.write'

type EssayActions = {
  keep: (essayId: string) => Promise<void>
  unkeep: (essayId: string) => Promise<void>
  decline: (essayId: string) => Promise<void>
  restore: (essayId: string) => Promise<void>
}

export const useEssayActions = (): EssayActions => {
  const isOnThisPlatform = usePlatformFeature('essays')
  const { user } = useAuth()
  const haze = useHaze()
  const t = useTranslate()
  const userId = user?.id ?? null

  const run = useCallback(
    async (action: EssayAction, essayId: string): Promise<void> => {
      if (!isOnThisPlatform || userId === null) return
      const outcome = await runEssayAction({ userId, essayId, action })
      if (outcome === 'saved') return
      haze.show({
        message: t('you.essay.write-failed'),
        tone: 'whisper',
        dedupeKey: FAILURE_DEDUPE_KEY,
      })
    },
    [haze, isOnThisPlatform, t, userId],
  )

  return {
    keep: (essayId) => run('keep', essayId),
    unkeep: (essayId) => run('unkeep', essayId),
    decline: (essayId) => run('decline', essayId),
    restore: (essayId) => run('restore', essayId),
  }
}
