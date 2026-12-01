import { useEffect, useState } from 'react'
import { delay } from '@tides/styleguide'
import { type TranslationKey } from '@tides/translations'
import type { AuthStatus } from '../../../services/auth'

type BootWaitingCopy = { show: false } | { show: true; textKey: TranslationKey }

export const useBootWaitingCopy = (authStatus: AuthStatus): BootWaitingCopy => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), delay.ambient)
    return () => clearTimeout(timer)
  }, [])

  if (!show) return { show: false }
  return {
    show: true,
    textKey: authStatus === 'authed-pending' ? 'app.boot.holding' : 'app.boot.settling',
  }
}
