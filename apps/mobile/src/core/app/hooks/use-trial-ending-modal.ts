import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { useTranslate } from '../../../modules/language'
import { hasTrialEndingShown, markTrialEndingShown } from '../../services/prefs'

// The welcome lands on a first arrival with nothing else competing; this lands
// on a returning user's Today, where the dial, the greeting and the sky note
// are all still settling. Long enough for Today to finish becoming itself.
const TRIAL_ENDING_SETTLE_MS = 1600

type UseTrialEndingModalParams = {
  criticalHydrationDone: boolean
  trialLapsed: boolean
  paywallEnabled: boolean
  hasStoreEntitlement: boolean
  blocked: boolean
  onOpenPaywall: () => void
}

export const useTrialEndingModal = ({
  criticalHydrationDone,
  trialLapsed,
  paywallEnabled,
  hasStoreEntitlement,
  blocked,
  onOpenPaywall,
}: UseTrialEndingModalParams) => {
  const t = useTranslate()
  const [visible, setVisible] = useState(false)
  const mountedAtRef = useRef(Date.now())

  const eligible =
    criticalHydrationDone && paywallEnabled && trialLapsed && !hasTrialEndingShown()

  // Subscribing is the decision this moment exists to invite, so taking it
  // spends the occasion. Without this, a subscriber who later cancels reaches a
  // past `trialEndsAt` with an unspent flag and is told their fourteen days
  // have ended — long after they decided.
  useEffect(() => {
    if (!criticalHydrationDone || !hasStoreEntitlement) return
    void markTrialEndingShown()
  }, [criticalHydrationDone, hasStoreEntitlement])

  useEffect(() => {
    if (!eligible || blocked || visible) return
    const elapsed = Date.now() - mountedAtRef.current
    const remaining = Math.max(TRIAL_ENDING_SETTLE_MS - elapsed, 0)
    const timer = setTimeout(() => setVisible(true), remaining)
    return () => clearTimeout(timer)
  }, [eligible, blocked, visible])

  useEffect(() => {
    if (!visible) return
    AccessibilityInfo.announceForAccessibility(t('today.trial-ending.label'))
  }, [visible, t])

  const onStay = useCallback(() => {
    setVisible(false)
    void markTrialEndingShown()
  }, [])

  const onSeePlans = useCallback(() => {
    setVisible(false)
    void markTrialEndingShown()
    onOpenPaywall()
  }, [onOpenPaywall])

  return { visible, onSeePlans, onStay } as const
}
