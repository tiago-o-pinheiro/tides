import type { FastifyBaseLogger } from 'fastify'
import type { EmailMessage, EmailSender } from './email.types'

// Development only — `assertEmailConfig` refuses to let production boot on
// this provider. The code is in the log because reading it there is the whole
// point locally, so it travels under `body`: every `text` key is redacted
// server-wide to keep dream text out of logs.
export const createConsoleEmailSender = (log: FastifyBaseLogger): EmailSender => ({
  send: async (message: EmailMessage) => {
    log.info(
      {
        event: 'email.console',
        to: message.to,
        subject: message.subject,
        body: message.text,
      },
      'Email (console provider — not delivered)',
    )
  },
})
