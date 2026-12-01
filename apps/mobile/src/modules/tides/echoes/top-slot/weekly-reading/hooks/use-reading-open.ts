import { useCallback, useState } from 'react'
import * as Haptics from 'expo-haptics'

export const useReadingOpen = () => {
  const [open, setOpen] = useState(false)

  const handleOpen = useCallback((): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    setOpen(true)
  }, [])

  const handleClose = useCallback((): void => {
    setOpen(false)
  }, [])

  return { open, handleOpen, handleClose } as const
}
