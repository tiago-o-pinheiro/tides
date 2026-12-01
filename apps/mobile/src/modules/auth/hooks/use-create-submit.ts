import { useCallback } from 'react'
import { EMAIL_PASSWORD_MIN_LENGTH } from '@tides/models'
import { useHaze } from '../../../common/components'
import { writePendingEmailConfirmation } from '../../../core/services/prefs'
import { useLanguage, useTranslate } from '../../language'
import { setCandidatePassword } from '../lib/candidate-password-hold'
import { registerEmailAccount } from '../lib/email-auth-api'
import { showGenericHaze, showNetworkFailureHaze } from '../lib/email-auth-haze'
import { type PasswordRefusal } from '../lib/email-auth-failure'
import { useEmailSubmit } from './use-email-submit'

type Handlers = {
  onSent: (email: string) => void
  onPasswordRefused: (refusal: PasswordRefusal) => void
  onEmailRefused: () => void
}

export const useCreateSubmit = ({
  onSent,
  onPasswordRefused,
  onEmailRefused,
}: Handlers) => {
  const t = useTranslate()
  const haze = useHaze()
  const { language: locale } = useLanguage()
  const { pending, submit } = useEmailSubmit()

  const run = useCallback(
    (email: string, password: string) => {
      if (password.length < EMAIL_PASSWORD_MIN_LENGTH) {
        onPasswordRefused('too-short')
        return
      }
      void submit(
        async () => {
          await registerEmailAccount({ email, password, locale })
          setCandidatePassword(password)
          await writePendingEmailConfirmation(email)
          onSent(email)
        },
        (failure) => {
          if (showNetworkFailureHaze(haze, t, failure)) return
          if (failure.kind === 'password-refused') {
            onPasswordRefused(failure.refusal)
            return
          }
          if (failure.kind === 'email-invalid') {
            onEmailRefused()
            return
          }
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, locale, onSent, onPasswordRefused, onEmailRefused],
  )

  return { pending, run } as const
}
