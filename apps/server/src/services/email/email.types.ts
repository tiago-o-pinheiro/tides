export type EmailMessage = {
  to: string
  subject: string
  text: string
  html?: string
}

export type EmailSender = {
  send: (message: EmailMessage) => Promise<void>
}
