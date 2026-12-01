import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { sendEmail } from '../../../services/email/email'
import {
  buildEmailAuthCodeMessage,
  type EmailAuthPurpose,
} from '../../../services/email/messages'
import { EMAIL_AUTH_CODE_TTL_MINUTES, issueEmailAuthCode } from './email-auth-token'

// The outbound send is deliberately not awaited. These endpoints answer 204
// whether or not mail went out, so blocking on Resend buys the caller nothing
// and costs them the answer to "does this address have an account" — a hit
// would sit through an HTTP round-trip that a miss does not.
export const dispatchEmailAuthCode = async (params: {
  userId: string
  to: string
  locale: SupportedLocale
  purpose: EmailAuthPurpose
  candidatePasswordHash?: string | null
  log: FastifyBaseLogger
}): Promise<boolean> => {
  const code = await issueEmailAuthCode(
    params.userId,
    params.purpose,
    params.candidatePasswordHash ?? null,
  )
  if (!code) return false

  void sendEmail(
    buildEmailAuthCodeMessage({
      to: params.to,
      locale: params.locale,
      purpose: params.purpose,
      code,
      ttlMinutes: EMAIL_AUTH_CODE_TTL_MINUTES,
    }),
    params.log,
  )
  return true
}
