import { useCallback, useState } from 'react'

type EssaySheetState = {
  essayId: string | null
  visible: boolean
}

export const useEssaySheet = () => {
  const [sheet, setSheet] = useState<EssaySheetState>({ essayId: null, visible: false })

  const open = useCallback((essayId: string) => setSheet({ essayId, visible: true }), [])
  const close = useCallback(() => setSheet((current) => ({ ...current, visible: false })), [])

  return { essayId: sheet.essayId, visible: sheet.visible, open, close } as const
}
