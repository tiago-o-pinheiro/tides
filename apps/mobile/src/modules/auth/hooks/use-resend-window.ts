import { useCallback, useEffect, useState } from 'react'
import { EMAIL_AUTH_RESEND_INTERVAL_MS } from '@tides/models'

// The constraint becomes prose, not a meter. Tracked in memory only: on a cold
// start the invitation simply shows, and a 429 closes it again.
export const useResendWindow = () => {
  const [closedAt, setClosedAt] = useState<number | null>(null)

  useEffect(() => {
    if (closedAt === null) return
    const remaining = closedAt + EMAIL_AUTH_RESEND_INTERVAL_MS - Date.now()
    const timer = setTimeout(
      () => {
        setClosedAt(null)
      },
      Math.max(0, remaining),
    )
    return () => {
      clearTimeout(timer)
    }
  }, [closedAt])

  const close = useCallback(() => {
    setClosedAt(Date.now())
  }, [])

  return { canResend: closedAt === null, close } as const
}
