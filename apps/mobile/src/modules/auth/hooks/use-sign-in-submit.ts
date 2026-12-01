import { useCallback, useState } from 'react'
import { useHaze } from '../../../common/components'
import { adoptSession } from '../../../core/services/auth'
import { useTranslate } from '../../language'
import { signInWithEmail } from '../lib/email-auth-api'
import { showNetworkFailureHaze } from '../lib/email-auth-haze'
import { useEmailSubmit } from './use-email-submit'

export const useSignInSubmit = () => {
  const t = useTranslate()
  const haze = useHaze()
  const [failed, setFailed] = useState(false)
  const { pending, submit } = useEmailSubmit()

  const run = useCallback(
    (email: string, password: string) => {
      setFailed(false)
      void submit(
        async () => {
          const session = await signInWithEmail({ email, password })
          await adoptSession(session)
        },
        (failure) => {
          if (showNetworkFailureHaze(haze, t, failure)) return
          setFailed(true)
        },
      )
    },
    [submit, haze, t],
  )

  return { failed, pending, run } as const
}
