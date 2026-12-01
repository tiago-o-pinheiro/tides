import { useCallback, useEffect, useRef, useState } from 'react'
import { AccessibilityInfo } from 'react-native'
import { useTranslate } from '../../../modules/language'
import {
  LEGAL_NOTICE_EFFECTIVE_AT,
  LEGAL_NOTICE_VERSION,
} from '../../constants/legal-notice'
import { onLegalNoticeReopenRequested } from '../../services/legal-notice/legal-notice-reopen'
import { markLegalNoticeAcknowledged, readLegalNoticeAck } from '../../services/prefs'

// The shell's own entrance (duration.breeze, 520ms) and the trial-welcome
// settle (1000ms) both have to be past before a legal notice may land.
const LEGAL_NOTICE_SETTLE_MS = 1600

const LAUNCHED_AT = Date.now()

let shownThisLaunch = false
let yieldedThisLaunch = false

type LegalNoticeAccount = {
  id: string
  createdAt: string
  onboardedAt: string | null
  termsAcceptedVersion?: string | null | undefined
}

type UseLegalNoticeModalParams = {
  criticalHydrationDone: boolean
  account: LegalNoticeAccount | null
  blocked: boolean
}

export const useLegalNoticeModal = ({
  criticalHydrationDone,
  account,
  blocked,
}: UseLegalNoticeModalParams) => {
  const t = useTranslate()
  const [visible, setVisible] = useState(false)
  const [ackMatchesCurrent, setAckMatchesCurrent] = useState<boolean | null>(null)

  const blockedRef = useRef(blocked)
  blockedRef.current = blocked

  const accountId = account?.id ?? null
  const predatesPublication =
    account !== null && Date.parse(account.createdAt) < LEGAL_NOTICE_EFFECTIVE_AT
  const onboarded = account?.onboardedAt != null
  const acceptedOnServer = account?.termsAcceptedVersion === LEGAL_NOTICE_VERSION

  useEffect(() => {
    if (accountId === null) {
      setAckMatchesCurrent(null)
      return
    }
    let abandoned = false
    void readLegalNoticeAck(accountId).then((stored) => {
      if (abandoned) return
      setAckMatchesCurrent(stored === LEGAL_NOTICE_VERSION)
    })
    return () => {
      abandoned = true
    }
  }, [accountId])

  // An account created under the current documents accepted them at sign-in.
  // Recording that silently is what makes the *next* version bump show once.
  useEffect(() => {
    if (accountId === null || predatesPublication) return
    if (ackMatchesCurrent !== false) return
    void markLegalNoticeAcknowledged(accountId, LEGAL_NOTICE_VERSION)
    setAckMatchesCurrent(true)
  }, [accountId, predatesPublication, ackMatchesCurrent])

  const eligible =
    criticalHydrationDone &&
    accountId !== null &&
    onboarded &&
    predatesPublication &&
    !acceptedOnServer &&
    ackMatchesCurrent === false &&
    !shownThisLaunch &&
    !yieldedThisLaunch

  useEffect(() => {
    if (!eligible || visible) return
    const remaining = Math.max(
      LEGAL_NOTICE_SETTLE_MS - (Date.now() - LAUNCHED_AT),
      0,
    )
    const timer = setTimeout(() => {
      if (blockedRef.current) {
        yieldedThisLaunch = true
        return
      }
      shownThisLaunch = true
      setVisible(true)
    }, remaining)
    return () => clearTimeout(timer)
  }, [eligible, visible])

  useEffect(() => {
    if (!visible) return
    AccessibilityInfo.announceForAccessibility(t('legal.notice.a11y.announce'))
  }, [visible, t])

  useEffect(
    () =>
      onLegalNoticeReopenRequested(() => {
        shownThisLaunch = true
        setVisible(true)
      }),
    [],
  )

  const onDismiss = useCallback(() => {
    setVisible(false)
  }, [])

  return { visible, onDismiss } as const
}
