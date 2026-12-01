import { useEffect, useRef } from 'react'
import {
  clearWidgetPayload,
  requestSkyWidgetUpdate,
  requestTodayWidgetUpdate,
} from '../../../modules/widget'
import type { AuthStatus } from '../../services/auth'

export const useWidgetSignOutClear = (status: AuthStatus): void => {
  const previousStatusRef = useRef<AuthStatus>(status)

  useEffect(() => {
    const previous = previousStatusRef.current
    previousStatusRef.current = status
    if (previous !== 'authed' || status !== 'guest') return
    void clearWidgetPayload()
      .then(() => requestSkyWidgetUpdate())
      .then(() => requestTodayWidgetUpdate())
  }, [status])
}
