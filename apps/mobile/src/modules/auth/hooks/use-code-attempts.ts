import { useCallback, useRef, useState } from 'react'
import { EMAIL_AUTH_MAX_ATTEMPTS } from '@tides/models'
import { type TranslationKey } from '@tides/translations'

const LAST_WARNING_AT = EMAIL_AUTH_MAX_ATTEMPTS - 1

export type CodeAttemptOutcome = 'mismatch' | 'exhausted'

export type CodeAttemptNote = { key: TranslationKey; atEdge: boolean }

// One warning at the edge, never a countdown. The fifth mismatch goes straight
// to the rested state rather than announcing a lockout.
export const useCodeAttempts = () => {
  const failures = useRef(0)
  const [note, setNote] = useState<CodeAttemptNote | null>(null)
  const [mismatchToken, setMismatchToken] = useState(0)

  const registerMismatch = useCallback((): CodeAttemptOutcome => {
    failures.current += 1
    setMismatchToken((token) => token + 1)
    if (failures.current >= EMAIL_AUTH_MAX_ATTEMPTS) {
      setNote(null)
      return 'exhausted'
    }
    setNote(
      failures.current >= LAST_WARNING_AT
        ? { key: 'auth.email.code.mismatch.last', atEdge: true }
        : { key: 'auth.email.code.mismatch', atEdge: false },
    )
    return 'mismatch'
  }, [])

  const reset = useCallback(() => {
    failures.current = 0
    setNote(null)
  }, [])

  return { mismatchToken, note, registerMismatch, reset } as const
}
