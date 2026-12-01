import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import {
  discardDreamWords,
  dreamWordsOn,
  readDreamWords,
  restoreDreamWords,
  subscribeDreamWords,
  type KeptDreamWordsById,
} from '../../../../../core/services/cache'

export const useDreamWords = (dayKey: string) => {
  const stored = useSyncExternalStore(subscribeDreamWords, readDreamWords)
  const kept = useMemo(() => dreamWordsOn(stored, dayKey), [stored, dayKey])
  const [letGoRecords, setLetGoRecords] = useState<KeptDreamWordsById | null>(null)

  const letGo = useCallback(async (): Promise<void> => {
    if (kept === null) return
    if (await discardDreamWords(kept.ids)) setLetGoRecords(kept.records)
  }, [kept])

  const undo = useCallback(async (): Promise<void> => {
    if (letGoRecords === null) return
    if (await restoreDreamWords(letGoRecords)) setLetGoRecords(null)
  }, [letGoRecords])

  return { kept, hasLetGo: letGoRecords !== null && kept === null, letGo, undo } as const
}
