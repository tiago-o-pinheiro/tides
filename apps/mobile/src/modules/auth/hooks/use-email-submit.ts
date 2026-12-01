import { useCallback, useEffect, useRef, useState } from 'react'
import {
  readEmailAuthFailure,
  type EmailAuthFailure,
} from '../lib/email-auth-failure'

export const useEmailSubmit = () => {
  const [pending, setPending] = useState(false)
  const inFlight = useRef(false)
  const mounted = useRef(true)

  useEffect(
    () => () => {
      mounted.current = false
    },
    [],
  )

  const submit = useCallback(
    async (
      work: () => Promise<void>,
      onFailure: (failure: EmailAuthFailure) => void,
    ): Promise<void> => {
      if (inFlight.current) return
      inFlight.current = true
      setPending(true)
      try {
        await work()
      } catch (error) {
        if (mounted.current) onFailure(readEmailAuthFailure(error))
      } finally {
        inFlight.current = false
        if (mounted.current) setPending(false)
      }
    },
    [],
  )

  return { pending, submit } as const
}
