import { useRef } from 'react'
import type { Models } from '@tides/models'
import { markHeldReachedBySave } from '../../../modules/tides/lib/held-arrival'
import { markFirstCheckinSaved } from '../../services/prefs'

type UseEntrySaveBeatArgs = {
  held: boolean
  releaseHeldDefer: () => void
}

export const useEntrySaveBeat = ({ held, releaseHeldDefer }: UseEntrySaveBeatArgs) => {
  const savedSinceOpen = useRef(false)

  const noteSaved = (entry: Models.MoodEntry | null) => {
    void markFirstCheckinSaved()
    if (entry !== null) {
      savedSinceOpen.current = true
      return
    }
    markHeldReachedBySave()
    releaseHeldDefer()
  }

  const settle = () => {
    if (!savedSinceOpen.current) return
    savedSinceOpen.current = false
    if (!held) markHeldReachedBySave()
    releaseHeldDefer()
  }

  return { noteSaved, settle } as const
}
