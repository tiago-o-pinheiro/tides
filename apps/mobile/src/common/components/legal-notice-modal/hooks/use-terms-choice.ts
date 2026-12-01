import { useCallback } from 'react'

type Options = {
  onAccept: () => Promise<boolean>
  onNotNow: () => Promise<boolean>
  onDismiss: () => void
  showsDeclineHaze: boolean
  beginHaze: () => Promise<void>
}

export const useTermsChoice = ({
  onAccept,
  onNotNow,
  onDismiss,
  showsDeclineHaze,
  beginHaze,
}: Options) => {
  const handleAccept = useCallback(async (): Promise<void> => {
    if (await onAccept()) onDismiss()
  }, [onAccept, onDismiss])

  const handleNotNow = useCallback(async (): Promise<void> => {
    const hazeDue = showsDeclineHaze
    if (!(await onNotNow())) return
    if (hazeDue) await beginHaze()
    else onDismiss()
  }, [onNotNow, onDismiss, showsDeclineHaze, beginHaze])

  return { handleAccept, handleNotNow } as const
}
