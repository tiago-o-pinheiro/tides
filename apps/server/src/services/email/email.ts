import type { FastifyBaseLogger } from 'fastify'
import { EMAIL_PROVIDERS, emailConfig } from './config'
import { createConsoleEmailSender } from './console.sender'
import { createResendEmailSender } from './resend.sender'
import type { EmailMessage, EmailSender } from './email.types'

export const createEmailSender = (log: FastifyBaseLogger): EmailSender =>
  emailConfig.provider() === EMAIL_PROVIDERS.resend
    ? createResendEmailSender()
    : createConsoleEmailSender(log)

// Never throws. Every caller answers 204 whatever happened — the endpoints are
// non-enumerating by contract, so a delivery failure cannot be allowed to
// become the one response that differs. The boot assertion is what guarantees
// sending is possible at all; this is what keeps a transient failure quiet.
export const sendEmail = async (
  message: EmailMessage,
  log: FastifyBaseLogger,
): Promise<boolean> => {
  try {
    await createEmailSender(log).send(message)
    return true
  } catch (error) {
    log.error(
      { err: error, event: 'email.send.failed', provider: emailConfig.provider() },
      'Email delivery failed',
    )
    return false
  }
}
