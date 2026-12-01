import { useCallback, useState } from 'react'
import { discardDreamWords, dreamWordsOn, readDreamWords } from '../../../../../core/services/cache'

export const useCarriedDreamWords = (nightDayKey: string) => {
  const [carried] = useState(() => dreamWordsOn(readDreamWords(), nightDayKey))
  const clearCarried = useCallback(async (): Promise<void> => {
    if (carried !== null) await discardDreamWords(carried.ids)
  }, [carried])
  return { carriedText: carried?.note ?? '', clearCarried } as const
}
