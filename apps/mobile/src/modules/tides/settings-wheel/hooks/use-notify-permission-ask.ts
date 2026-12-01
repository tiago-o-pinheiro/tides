import { useCallback, useRef, useState } from 'react'


type UseNotifyPermissionAskArgs = {
  requestPermission: () => Promise<void>
}

export const useNotifyPermissionAsk = ({
  requestPermission,
}: UseNotifyPermissionAskArgs) => {
  const [askPending, setAskPending] = useState(false)
  const askInFlight = useRef(false)

  const ask = useCallback(() => {
    if (askInFlight.current) return
    askInFlight.current = true
    setAskPending(true)
    void requestPermission()
      .catch(() => {})
      .finally(() => {
        askInFlight.current = false
        setAskPending(false)
      })
  }, [requestPermission])

  return { askPending, ask } as const
}
