import { useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { usePlatformFeature } from '@tides/ui/hooks/use-platform-feature'
import { useAuth } from '../../../../../core/services/auth'
import { astrologyOn } from '../../../lib/astrology-on'
import { accountAgeDays, isColdStart } from '../../../lib/is-cold-start'
import { claimAstrologyOffer, recordAstrologyOffer } from '../astrology-offer-state'

export const useAstrologyOffer = (patternPresent: boolean, onOpenAstrology: () => void) => {
  const { user } = useAuth()
  const carried = usePlatformFeature('astrology') && Platform.OS === 'android'
  const enabled = astrologyOn(user, carried)
  const established = user !== null && !isColdStart({
    patternPresent,
    accountAgeDays: accountAgeDays(user.createdAt, new Date()),
    cachedEntryCount: user.entryCount ?? 0,
  })
  const [offeredTo, setOfferedTo] = useState<string | null>(null)
  const attempt = useRef<{ userId: string; claim: Promise<boolean> } | null>(null)

  useEffect(() => {
    let active = true
    if (!carried || !user) return
    if (enabled) {
      setOfferedTo(null)
      attempt.current = null
      void recordAstrologyOffer('shown').catch(() => {})
    } else if (established) {
      if (attempt.current?.userId !== user.id) {
        attempt.current = { userId: user.id, claim: claimAstrologyOffer() }
      }
      void attempt.current.claim.then((show) => {
        if (active && show) setOfferedTo(user.id)
      })
    }
    return () => { active = false }
  }, [carried, enabled, established, user?.id])

  const dismiss = () => {
    setOfferedTo(null)
    void recordAstrologyOffer('dismissed').catch(() => {})
  }
  const open = () => {
    dismiss()
    onOpenAstrology()
  }

  return {
    visible: carried && !enabled && established && offeredTo !== null && offeredTo === user?.id,
    dismiss,
    open,
  }
}
