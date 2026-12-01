import { useEffect, useRef } from 'react'
import * as Haptics from 'expo-haptics'
import { type PageRoom } from '../lib/page-room'

export const useFullPageHaptic = (room: PageRoom): void => {
  const wasFull = useRef(room === 'full')

  useEffect(() => {
    const full = room === 'full'
    if (full && !wasFull.current) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    }
    wasFull.current = full
  }, [room])
}
