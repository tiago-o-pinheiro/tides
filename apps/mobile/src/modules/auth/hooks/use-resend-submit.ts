import { useCallback } from 'react'
import { useHaze } from '../../../common/components'
import { useLanguage, useTranslate } from '../../language'
import {
  requestPasswordReset,
  resendConfirmationCode,
} from '../lib/email-auth-api'
import { showGenericHaze, showNetworkFailureHaze } from '../lib/email-auth-haze'
import { type PasswordRefusal } from '../lib/email-auth-failure'
import { useEmailSubmit } from './use-email-submit'

type Handlers = {
  onSent: () => void
  onPasswordRefused?: (refusal: PasswordRefusal) => void
}

// Both code screens resend through the route that issued the code in the first
// place, so a fresh code carries the same binding the original one did.
export const useResendSubmit = ({ onSent, onPasswordRefused }: Handlers) => {
  const t = useTranslate()
  const haze = useHaze()
  const { language: locale } = useLanguage()
  const { pending, submit } = useEmailSubmit()

  const resendConfirmation = useCallback(
    (email: string, password: string) => {
      void submit(
        async () => {
          await resendConfirmationCode({ email, password, locale })
          onSent()
        },
        (failure) => {
          if (failure.kind === 'rate-limited') {
            onSent()
            return
          }
          if (showNetworkFailureHaze(haze, t, failure)) return
          if (failure.kind === 'password-refused') {
            onPasswordRefused?.(failure.refusal)
            return
          }
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, locale, onSent, onPasswordRefused],
  )

  const resendReset = useCallback(
    (email: string) => {
      void submit(
        async () => {
          await requestPasswordReset({ email, locale })
          onSent()
        },
        (failure) => {
          if (failure.kind === 'rate-limited') {
            onSent()
            return
          }
          if (showNetworkFailureHaze(haze, t, failure)) return
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, locale, onSent],
  )

  return { pending, resendConfirmation, resendReset } as const
}
