import { useCallback, useEffect, useState } from 'react'
import {
  markAwarenessInviteDismissed,
  readAwarenessInviteDismissed,
} from '../../../../../../core/services/prefs/awareness-invite'

export const useInviteDismissed = (userId: string) => {
  const [isDismissed, setIsDismissed] = useState(true)

  useEffect(() => {
    let isCancelled = false
    void readAwarenessInviteDismissed(userId).then((dismissed) => {
      if (!isCancelled) setIsDismissed(dismissed)
    })
    return () => {
      isCancelled = true
    }
  }, [userId])

  const dismiss = useCallback(() => {
    setIsDismissed(true)
    void markAwarenessInviteDismissed(userId)
  }, [userId])

  return { isDismissed, dismiss } as const
}
