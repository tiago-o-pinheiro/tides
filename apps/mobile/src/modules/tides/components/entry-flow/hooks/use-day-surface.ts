import { useCallback, useState } from 'react'
import type { Models } from '@tides/models'
import { type JoinedPage } from '../../../lib/same-day-join'
import { WRITING_STEP, type ComposerStep } from '../lib/composer-seed'

export type AddingWords = {
  entry: Models.MoodEntry
  joined: JoinedPage | null
  step: ComposerStep
}

export const useDaySurface = (open: boolean) => {
  const [saved, setSaved] = useState<Models.MoodEntry | null>(null)
  const [adding, setAdding] = useState<AddingWords | null>(null)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setSaved(null)
      setAdding(null)
    }
  }

  const showSaved = useCallback((entry: Models.MoodEntry) => {
    setSaved(entry)
    setAdding(null)
  }, [])

  const addWordsTo = useCallback(
    (entry: Models.MoodEntry, joined: JoinedPage | null = null, step: ComposerStep = WRITING_STEP) =>
      setAdding({ entry, joined, step }),
    [],
  )

  return { saved, adding, showSaved, addWordsTo } as const
}
