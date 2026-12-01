import { useCallback } from 'react'
import { type HazeApi } from '../../../../common/components'
import { type TranslateFn } from '../../../language'
import { patchMe } from '../../you-edits/patch-me'

type UseDreamJournalToggleArgs = {
  haze: HazeApi
  t: TranslateFn
}

export const useDreamJournalToggle = ({ haze, t }: UseDreamJournalToggleArgs) => {
  const handleDreamJournalChange = useCallback(
    async (next: boolean) => {
      try {
        await patchMe({ dreamJournalEnabled: next })
        if (!next) return
        haze.show({
          message: t('you.data.dreams.toast.on'),
          tone: 'acknowledged',
          dedupeKey: 'settings.dream-journal',
          durationMs: 2600,
          throttleMs: 1500,
        })
      } catch {
        haze.show({
          message: t('settings.save.unmet.haze'),
          tone: 'unmet',
          dedupeKey: 'settings.dream-journal.failed',
          durationMs: 3800,
          throttleMs: 4000,
        })
      }
    },
    [haze, t],
  )

  return { handleDreamJournalChange } as const
}
