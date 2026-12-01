import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { isAppleHealthAvailable } from '../apple-health-availability'
import {
  markAppleHealthWriteHeld,
  readAppleHealthEnabled,
  writeAppleHealthEnabled,
} from '../apple-health-pref'
import { stateOfMindWriteStatus } from '../healthkit-adapter'
import { setAppleHealthEnabled } from '../set-apple-health-enabled'

export type AppleHealthStatus = 'unavailable' | 'off' | 'on' | 'denied'
export type AppleHealthOutcome = AppleHealthStatus | 'failed'

const statusListeners = new Set<(status: AppleHealthStatus) => void>()

const resolveStatus = async (): Promise<AppleHealthStatus> => {
  if (!(await isAppleHealthAvailable())) return 'unavailable'
  const [authorization, intent] = await Promise.all([
    stateOfMindWriteStatus().catch(() => 'notDetermined' as const),
    readAppleHealthEnabled(),
  ])
  if (authorization === 'authorized') {
    await markAppleHealthWriteHeld()
    return intent ? 'on' : 'off'
  }
  if (intent) await writeAppleHealthEnabled(false)
  return authorization === 'denied' ? 'denied' : 'off'
}

export const useAppleHealth = () => {
  const [status, setStatus] = useState<AppleHealthStatus>('unavailable')

  const refresh = useCallback(async (): Promise<AppleHealthStatus> => {
    const next = await resolveStatus()
    statusListeners.forEach((listener) => listener(next))
    return next
  }, [])

  useEffect(() => {
    statusListeners.add(setStatus)
    void refresh()
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh()
    })
    return () => {
      statusListeners.delete(setStatus)
      subscription.remove()
    }
  }, [refresh])

  const toggle = useCallback(
    async (next: boolean): Promise<AppleHealthOutcome> => {
      const { failed } = await setAppleHealthEnabled(next)
      const resolved = await refresh()
      return failed ? 'failed' : resolved
    },
    [refresh],
  )

  return { status, toggle } as const
}
