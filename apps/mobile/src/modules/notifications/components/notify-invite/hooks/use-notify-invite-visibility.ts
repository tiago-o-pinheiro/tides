import { useCallback, useEffect, useRef, useState } from 'react'
import {
  hasMadeNotifyChoice,
  markNotifyInviteSeen,
  readNotifyInviteState,
} from '../../../../../core/services/prefs/notify-invite'
import { getNotifyPrefs } from '../../../notify-prefs'

const hasEnabledTrigger = async (): Promise<boolean> => {
  const prefs = await getNotifyPrefs()
  return prefs.master || prefs.moonPhase || prefs.moonSign || prefs.newInsight || prefs.dailyReminder
}

const shouldOffer = async (userId: string): Promise<boolean> => {
  try {
    const { eligible, seen } = await readNotifyInviteState(userId)
    if (!eligible || seen) return false
    if (await hasMadeNotifyChoice()) return false
    return !(await hasEnabledTrigger())
  } catch {
    return false
  }
}

export const useNotifyInviteVisibility = (userId: string) => {
  const [visible, setVisible] = useState(false)
  const visibleRef = useRef(false)

  useEffect(() => {
    let cancelled = false
    void shouldOffer(userId).then((offer) => {
      if (cancelled || !offer) return
      visibleRef.current = true
      setVisible(true)
    })
    return () => {
      cancelled = true
      if (visibleRef.current) void markNotifyInviteSeen(userId)
    }
  }, [userId])

  const markSeen = useCallback(() => {
    void markNotifyInviteSeen(userId)
  }, [userId])

  return { visible, markSeen } as const
}
