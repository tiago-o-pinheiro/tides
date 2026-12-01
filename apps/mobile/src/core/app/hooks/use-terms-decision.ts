import { useCallback, useEffect, useRef, useState } from 'react'
import { type Models } from '@tides/models'
import { recordTerms } from '../../services/legal-notice/record-terms'

type TermsDecision = Models.RecordTermsInput['decision']

export const useTermsDecision = (sheetVisible: boolean) => {
  const [pending, setPending] = useState<TermsDecision | null>(null)
  const [failed, setFailed] = useState(false)
  const inFlight = useRef(false)

  useEffect(() => {
    if (!sheetVisible) setFailed(false)
  }, [sheetVisible])

  const decide = useCallback(async (decision: TermsDecision): Promise<boolean> => {
    if (inFlight.current) return false
    inFlight.current = true
    setPending(decision)
    setFailed(false)
    try {
      await recordTerms(decision)
      return true
    } catch {
      setFailed(true)
      return false
    } finally {
      inFlight.current = false
      setPending(null)
    }
  }, [])

  const accept = useCallback(() => decide('accepted'), [decide])
  const notNow = useCallback(() => decide('declined'), [decide])

  return { accepting: pending === 'accepted', failed, accept, notNow } as const
}
