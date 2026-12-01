import { useCallback } from 'react'
import { useHaze } from '../../../common/components'
import { useLanguage, useTranslate } from '../../language'
import { requestPasswordReset } from '../lib/email-auth-api'
import { showGenericHaze, showNetworkFailureHaze } from '../lib/email-auth-haze'
import { useEmailSubmit } from './use-email-submit'

export const useRecoverSubmit = (onSent: (email: string) => void) => {
  const t = useTranslate()
  const haze = useHaze()
  const { language: locale } = useLanguage()
  const { pending, submit } = useEmailSubmit()

  const run = useCallback(
    (email: string) => {
      void submit(
        async () => {
          await requestPasswordReset({ email, locale })
          onSent(email)
        },
        (failure) => {
          if (showNetworkFailureHaze(haze, t, failure)) return
          showGenericHaze(haze, t)
        },
      )
    },
    [submit, haze, t, locale, onSent],
  )

  return { pending, run } as const
}
