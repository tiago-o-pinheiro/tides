export const EMAIL_PROVIDERS = { console: 'console', resend: 'resend' } as const
export type EmailProvider = (typeof EMAIL_PROVIDERS)[keyof typeof EMAIL_PROVIDERS]

export const EMAIL_SEND_TIMEOUT_MS = 10_000

const optionalEnv = (key: string): string | null => {
  const value = process.env[key]?.trim()
  return value && value.length > 0 ? value : null
}

const rawProvider = (): string | null => optionalEnv('EMAIL_PROVIDER')?.toLowerCase() ?? null

const isEmailProvider = (value: string): value is EmailProvider =>
  value === EMAIL_PROVIDERS.console || value === EMAIL_PROVIDERS.resend

export const emailConfig = {
  provider: (): EmailProvider => {
    const raw = rawProvider()
    return raw && isEmailProvider(raw) ? raw : EMAIL_PROVIDERS.console
  },
  resendApiKey: (): string | null => optionalEnv('RESEND_API_KEY'),
  from: (): string | null => optionalEnv('EMAIL_FROM'),
}

// Boot-time, not send-time. A missing key surfacing only as a password-reset
// mail that was never delivered is invisible in production: the endpoint still
// answers 204, the user waits for a code that does not exist, and nothing in
// the logs looks like an outage.
export const assertEmailConfig = (): void => {
  const raw = rawProvider()
  if (raw !== null && !isEmailProvider(raw)) {
    throw new Error(
      `EMAIL_PROVIDER is "${raw}", which is not a known provider. Expected "console" or "resend".`,
    )
  }

  const provider = emailConfig.provider()

  if (process.env.NODE_ENV === 'production' && provider === EMAIL_PROVIDERS.console) {
    throw new Error(
      'EMAIL_PROVIDER must be "resend" in production. The console provider delivers nothing, so confirmation and password-reset codes would never arrive.',
    )
  }

  if (provider === EMAIL_PROVIDERS.resend) {
    const missing = [
      emailConfig.resendApiKey() ? null : 'RESEND_API_KEY',
      emailConfig.from() ? null : 'EMAIL_FROM',
    ].filter((key): key is string => key !== null)
    if (missing.length > 0) {
      throw new Error(
        `EMAIL_PROVIDER is "resend" but ${missing.join(' and ')} ${missing.length > 1 ? 'are' : 'is'} unset. No email can be sent.`,
      )
    }
  }
}
