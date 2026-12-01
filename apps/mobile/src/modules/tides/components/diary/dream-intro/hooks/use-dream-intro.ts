import { useEffect, useState } from 'react'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useHaze } from '../../../../../../common/components'
import { useAuth } from '../../../../../../core/services/auth'
import { useTranslate } from '../../../../../language'
import { useDreamJournalToggle } from '../../../../settings-list/hooks/use-dream-journal-toggle'
import { claimDreamIntro, DREAM_INTRO_MIN_ENTRIES } from '../dream-intro-state'

export const useDreamIntro = () => {
  const { user } = useAuth()
  const t = useTranslate()
  const haze = useHaze()
  const carriesDreams = usePlatformFeature('dreams')
  const { handleDreamJournalChange } = useDreamJournalToggle({ haze, t })
  const userId = user?.id ?? null
  const eligible =
    userId !== null &&
    carriesDreams &&
    user?.dreamJournalEnabled !== true &&
    (user?.entryCount ?? 0) >= DREAM_INTRO_MIN_ENTRIES
  const [shownTo, setShownTo] = useState<string | null>(null)

  useEffect(() => {
    if (!eligible || userId === null) return
    let active = true
    void claimDreamIntro(userId).then((claimed) => {
      if (active && claimed) setShownTo(userId)
    })
    return () => {
      active = false
    }
  }, [eligible, userId])

  const dismiss = () => setShownTo(null)
  const accept = () => {
    setShownTo(null)
    void handleDreamJournalChange(true)
  }

  return { visible: eligible && shownTo === userId, accept, dismiss } as const
}
