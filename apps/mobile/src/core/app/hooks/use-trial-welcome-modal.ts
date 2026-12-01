import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { useTranslate } from '../../../modules/language'
import { hasTrialWelcomeShown, markTrialWelcomeShown } from '../../services/prefs'

// AuthedApp's own entrance (ShellBranch's FadeIn, duration.breeze = 520ms)
// is the last thing still animating once this hook's component mounts, on
// every arrival path (the onboarding settle, plain re-login, and the
// go-straight-in way past the dial). 520 + ~500ms margin, rounded to a
// legible number.
const TRIAL_WELCOME_SETTLE_MS = 1000

type UseTrialWelcomeModalParams = {
  criticalHydrationDone: boolean
  isTrialOnly: boolean
  paywallEnabled: boolean
  blockedByOtherSheet: boolean
}

export const useTrialWelcomeModal = ({
  criticalHydrationDone,
  isTrialOnly,
  paywallEnabled,
  blockedByOtherSheet,
}: UseTrialWelcomeModalParams) => {
  const t = useTranslate()
  const [visible, setVisible] = useState(false)
  const mountedAtRef = useRef(Date.now())

  const eligible =
    criticalHydrationDone && paywallEnabled && isTrialOnly && !hasTrialWelcomeShown()

  useEffect(() => {
    if (!eligible || blockedByOtherSheet || visible) return
    const elapsed = Date.now() - mountedAtRef.current
    const remaining = Math.max(TRIAL_WELCOME_SETTLE_MS - elapsed, 0)
    const timer = setTimeout(() => setVisible(true), remaining)
    return () => clearTimeout(timer)
  }, [eligible, blockedByOtherSheet, visible])

  useEffect(() => {
    if (!visible) return
    AccessibilityInfo.announceForAccessibility(t('today.trial-welcome.label'))
  }, [visible, t])

  const onClose = useCallback(() => {
    setVisible(false)
    void markTrialWelcomeShown()
  }, [])

  return { visible, onClose } as const
}
