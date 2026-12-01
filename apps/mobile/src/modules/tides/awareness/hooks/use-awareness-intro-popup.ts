import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { delay, duration } from '@tides/styleguide'
import { useTranslate } from '../../../language'
import { isAwarenessIntroDue, type AwarenessIntroGate } from '../lib/awareness-intro-due'

const AWARENESS_INTRO_SETTLE_MS = 1600
const LEGAL_SHEET_EXIT_MS = duration.normal

const LAUNCHED_AT = Date.now()

let attemptedThisLaunch = false

type UseAwarenessIntroPopupParams = Omit<
  AwarenessIntroGate,
  'attemptedThisLaunch' | 'hadCheckInAtLaunch'
> & {
  hasCheckedIn: boolean
  blocked: boolean
}

export const useAwarenessIntroPopup = ({
  blocked,
  hasCheckedIn,
  ...gate
}: UseAwarenessIntroPopupParams) => {
  const t = useTranslate()
  const [visible, setVisible] = useState(false)

  const blockedRef = useRef(blocked)
  blockedRef.current = blocked

  const previousLegalSheetVisible = useRef(gate.legalSheetVisible)
  const legalSheetClosedAt = useRef<number | null>(null)
  if (previousLegalSheetVisible.current && !gate.legalSheetVisible) {
    legalSheetClosedAt.current = Date.now()
  }
  previousLegalSheetVisible.current = gate.legalSheetVisible

  const checkedInAtLaunch = useRef<boolean | null>(null)
  if (gate.hydrated && checkedInAtLaunch.current === null) {
    checkedInAtLaunch.current = hasCheckedIn
  }

  const due = isAwarenessIntroDue({
    ...gate,
    hadCheckInAtLaunch: checkedInAtLaunch.current === true,
    attemptedThisLaunch,
  })

  useEffect(() => {
    if (!due || visible) return
    const settleRemaining = AWARENESS_INTRO_SETTLE_MS - (Date.now() - LAUNCHED_AT)
    const closedAt = legalSheetClosedAt.current
    const afterLegalRemaining =
      closedAt === null ? 0 : closedAt + LEGAL_SHEET_EXIT_MS + delay.ambient - Date.now()
    const timer = setTimeout(() => {
      attemptedThisLaunch = true
      if (blockedRef.current) return
      setVisible(true)
    }, Math.max(settleRemaining, afterLegalRemaining, 0))
    return () => clearTimeout(timer)
  }, [due, visible])

  useEffect(() => {
    if (!visible) return
    AccessibilityInfo.announceForAccessibility(t('awareness.consent.title'))
  }, [visible, t])

  const close = useCallback(() => setVisible(false), [])

  return { visible, close } as const
}
