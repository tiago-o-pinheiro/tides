import { useMemo, useSyncExternalStore } from 'react'
import {
  keptWordsOn,
  readKeptWords,
  subscribeKeptWords,
  type KeptWordsOnDay,
} from '../../../../../core/services/cache'

export const useKeptWords = (capturedAt: string): KeptWordsOnDay | null => {
  const kept = useSyncExternalStore(subscribeKeptWords, readKeptWords)
  return useMemo(() => keptWordsOn(kept, capturedAt), [kept, capturedAt])
}
