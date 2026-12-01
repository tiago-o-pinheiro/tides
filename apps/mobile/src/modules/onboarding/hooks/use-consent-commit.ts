import { useCallback, useState } from 'react'
import Constants, { ExecutionEnvironment } from 'expo-constants'
import {
  getPermissionState,
  requestPermissionIfNeeded,
  scheduleAllNotifications,
  updateNotifyPrefs,
} from '../../notifications'
import { markNotifyChoiceMade } from '../../../core/services/prefs/notify-invite'
import { type TranslateFn } from '../../language'
import { type ConsentToggleValues } from './use-consent-toggles'


type UseConsentCommitParams = {
  toggleValues: ConsentToggleValues
  master: boolean
  hour: number
  t: TranslateFn
  onBlocked: () => void
  onContinue: () => void
}

export const useConsentCommit = ({
  toggleValues,
  master,
  hour,
  t,
  onBlocked,
  onContinue,
}: UseConsentCommitParams) => {
  const [requesting, setRequesting] = useState(false)

  const handleEnable = useCallback(async () => {
    if (!master || Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
      onContinue()
      return
    }
    setRequesting(true)
    try {
      const result = await requestPermissionIfNeeded()
      await markNotifyChoiceMade()
      if (result !== 'granted') {
        if (result === 'denied') {
          const snapshot = await getPermissionState()
          if (snapshot?.canAskAgain) {
            return
          }
        }
        onBlocked()
        return
      }
      await updateNotifyPrefs((prev) => ({
        ...prev,
        master: true,
        moonPhase: toggleValues.moonPhase,
        moonSign: prev.moonSign,
        newInsight: toggleValues.newInsight,
        dailyReminder: toggleValues.dailyReminder,
        dailyReminderHour: hour,
      }))
      void scheduleAllNotifications(t, {
        moonPhase: toggleValues.moonPhase,
        moonSign: false,
        dailyReminder: toggleValues.dailyReminder,
        dailyReminderHour: hour,
      })
      onContinue()
    } catch {
      onContinue()
    } finally {
      setRequesting(false)
    }
  }, [master, toggleValues, hour, t, onBlocked, onContinue])

  return { requesting, handleEnable } as const
}
