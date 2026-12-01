import { useCallback } from 'react'
import { useHaze } from '../../../common/components'
import { adoptSession } from '../../../core/services/auth'
import { useTranslate } from '../../language'
import { clearCandidatePassword } from '../lib/candidate-password-hold'
import { confirmEmailAccount } from '../lib/email-auth-api'
import { showGenericHaze, showNetworkFailureHaze } from '../lib/email-auth-haze'
import { useEmailSubmit } from './use-email-submit'

type Handlers = {
  onCodeRejected: () => void
  onPasswordRejected: () => void
}

export const useConfirmSubmit = ({
  onCodeRejected,
  onPasswordRejected,
}: Handlers) => {
  const t = useTranslate()
  const haze = useHaze()
  const { pending, submit } = useEmailSubmit()

  const run = useCallback(
    (email: string, code: string, password: string) => {
      void submit(
        async () => {
          const session = await confirmEmailAccount({ email, code, password })
          clearCandidatePassword()
          await adoptSession(session)
        },
        (failure) => {
          if (showNetworkFailureHaze(haze, t, failure)) return
          if (failure.kind === 'credentials') {
            onPasswordRejected()
            return
          }
          if (failure.kind === 'code' || failure.kind === 'password-refused') {
            onCodeRejected()
            return
          }
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, onCodeRejected, onPasswordRejected],
  )

  return { pending, run } as const
}
