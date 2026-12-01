import { useCallback, useState } from 'react'
import { type Models } from '@tides/models'

type PopupSubject = {
  impression: Models.AwarenessImpression | null
  openId: number
  visible: boolean
}

const CLOSED: PopupSubject = { impression: null, openId: 0, visible: false }

export const usePopupSubject = () => {
  const [subject, setSubject] = useState<PopupSubject>(CLOSED)

  const openFor = useCallback((impression: Models.AwarenessImpression) => {
    setSubject((previous) => ({
      impression,
      openId: previous.openId + 1,
      visible: true,
    }))
  }, [])

  const close = useCallback(() => {
    setSubject((previous) => (previous.visible ? { ...previous, visible: false } : previous))
  }, [])

  return { subject, openFor, close } as const
}
