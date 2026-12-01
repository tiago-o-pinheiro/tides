import { EMAIL_SEND_TIMEOUT_MS, emailConfig } from './config'
import type { EmailMessage, EmailSender } from './email.types'

const RESEND_ENDPOINT = 'https://api.resend.com/emails'

export const createResendEmailSender = (): EmailSender => ({
  send: async (message: EmailMessage) => {
    const apiKey = emailConfig.resendApiKey()
    const from = emailConfig.from()
    if (!apiKey || !from) {
      throw new Error('Resend is selected but RESEND_API_KEY or EMAIL_FROM is unset.')
    }

    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        subject: message.subject,
        text: message.text,
        ...(message.html ? { html: message.html } : {}),
      }),
      signal: AbortSignal.timeout(EMAIL_SEND_TIMEOUT_MS),
    })

    if (!response.ok) {
      throw new Error(`Resend refused the message with status ${response.status}.`)
    }
  },
})
