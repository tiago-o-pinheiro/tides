import { useEffect, useState } from 'react'

export type SharePhase = 'idle' | 'preparing' | 'failed'

export const SHARE_FAILED_HOLD_MS = 3200

export const useSharePhase = () => {
  const [phase, setPhase] = useState<SharePhase>('idle')

  useEffect(() => {
    if (phase !== 'failed') return
    const timeout = setTimeout(() => setPhase('idle'), SHARE_FAILED_HOLD_MS)
    return () => clearTimeout(timeout)
  }, [phase])

  return { phase, setPhase } as const
}
