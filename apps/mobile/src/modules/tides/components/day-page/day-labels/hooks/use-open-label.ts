import { useCallback, useEffect, useState } from 'react'

export const useOpenLabel = (presentLabelIds: readonly string[]) => {
  const [openLabelId, setOpenLabelId] = useState<string | null>(null)

  const toggle = useCallback((labelId: string) => {
    setOpenLabelId((current) => (current === labelId ? null : labelId))
  }, [])

  const close = useCallback(() => setOpenLabelId(null), [])

  const stillPresent = openLabelId !== null && presentLabelIds.includes(openLabelId)
  useEffect(() => {
    if (openLabelId !== null && !stillPresent) setOpenLabelId(null)
  }, [openLabelId, stillPresent])

  return { openLabelId: stillPresent ? openLabelId : null, toggle, close } as const
}
