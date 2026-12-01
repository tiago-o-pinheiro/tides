import { useCallback } from 'react'
import { EMAIL_PASSWORD_MIN_LENGTH } from '@tides/models'
import { useHaze } from '../../../common/components'
import { useTranslate } from '../../language'
import { setNewPassword } from '../lib/email-auth-api'
import { showGenericHaze, showNetworkFailureHaze } from '../lib/email-auth-haze'
import { type PasswordRefusal } from '../lib/email-auth-failure'
import { useEmailSubmit } from './use-email-submit'

type ResetHandlers = {
  onDone: () => void
  onCodeRejected: () => void
  onPasswordRefused: (refusal: PasswordRefusal) => void
}

export const useResetSubmit = ({
  onDone,
  onCodeRejected,
  onPasswordRefused,
}: ResetHandlers) => {
  const t = useTranslate()
  const haze = useHaze()
  const { pending, submit } = useEmailSubmit()

  const run = useCallback(
    (email: string, code: string, password: string) => {
      if (password.length < EMAIL_PASSWORD_MIN_LENGTH) {
        onPasswordRefused('too-short')
        return
      }
      void submit(
        async () => {
          await setNewPassword({ email, code, password })
          onDone()
        },
        (failure) => {
          if (showNetworkFailureHaze(haze, t, failure)) return
          if (failure.kind === 'password-refused') {
            onPasswordRefused(failure.refusal)
            return
          }
          if (failure.kind === 'code') {
            onCodeRejected()
            return
          }
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, onDone, onCodeRejected, onPasswordRefused],
  )

  return { pending, run } as const
}
