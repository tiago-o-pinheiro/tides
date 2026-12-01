import { useCallback, useState } from 'react'

export const useDeclineUndo = () => {
  const [undoableEssayId, setUndoableEssayId] = useState<string | null>(null)

  const begin = useCallback((essayId: string) => setUndoableEssayId(essayId), [])
  const clear = useCallback(() => setUndoableEssayId(null), [])

  return { undoableEssayId, begin, clear } as const
}
