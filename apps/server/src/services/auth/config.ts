const requireEnv = (key: string): string => {
  const value = process.env[key]
  if (!value || value.length === 0) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  return value
}

export const ACCESS_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 30

export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 90

export const authConfig = {
  jwtSecret: () => requireEnv('JWT_SECRET'),
  googleWebClientId: () => requireEnv('GOOGLE_WEB_CLIENT_ID'),
}

const optionalEnv = (key: string): string | null => {
  const value = process.env[key]?.trim()
  return value && value.length > 0 ? value : null
}

export const APPLE_BUNDLE_ID_FALLBACK = 'com.tidesmobile.app'

// Only `bundleId` is required for sign-in, and it falls back rather than
// throwing: it is public (it is in app.json) and a missing env must not take
// the server down. The other three are the revoke-on-delete credentials; when
// they are absent sign-in still works and only revocation degrades.
export const appleConfig = {
  bundleId: (): string => optionalEnv('APPLE_BUNDLE_ID') ?? APPLE_BUNDLE_ID_FALLBACK,
  teamId: (): string | null => optionalEnv('APPLE_TEAM_ID'),
  keyId: (): string | null => optionalEnv('APPLE_KEY_ID'),
  privateKey: (): string | null => {
    const raw = process.env.APPLE_PRIVATE_KEY
    if (!raw) return null
    const normalized = raw.replace(/\\n/g, '\n').trim()
    return normalized.length > 0 ? normalized : null
  },
}

export const ADMIN_TOKEN_TTL_SECONDS = 60 * 60 * 12

export const adminEmails = (): Set<string> => {
  const raw = process.env.ADMIN_EMAILS ?? ''
  const emails = raw
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0)
  return new Set(emails)
}

export const adminWebOrigins = (): string[] => {
  const raw = process.env.ADMIN_WEB_ORIGIN ?? ''
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0)
}

// Off only on an explicit falsey word; unset, blank or unrecognisable reads as
// on. The asymmetry is the point: this lever sits over the routes every new
// account arrives through, so pulling it and finding it did nothing is a
// visible failure, while a misspelt value silently refusing every registration
// is not.
const EMAIL_AUTH_DISABLING_VALUES = new Set(['0', 'false', 'no', 'off'])

// Read per request, never captured at module load, so the value takes effect on
// a redeploy without a code change.
export const emailAuthConfig = {
  enabled: (): boolean => {
    const raw = process.env.EMAIL_AUTH_ENABLED?.trim().toLowerCase()
    return raw === undefined || !EMAIL_AUTH_DISABLING_VALUES.has(raw)
  },
}

export const EMAIL_AUTH_CODE_PEPPER_MIN_LENGTH = 32

// Without a pepper, a six-digit code hashed alongside its own salt in the same
// row is decorative: a leaked backup yields all one million candidates in
// milliseconds. The key has to live somewhere the database dump does not, so
// there is no fallback in any environment, development included: a default
// committed to source is the exact thing a pepper exists to prevent.
export const emailAuthCodePepper = (): string => {
  const configured = optionalEnv('EMAIL_AUTH_CODE_PEPPER')
  if (!configured) {
    throw new Error(
      'EMAIL_AUTH_CODE_PEPPER is unset. Email confirmation and password-reset codes have no key without it, and there is no in-source fallback.',
    )
  }
  return configured
}

export const assertEmailAuthCodePepper = (): void => {
  const configured = emailAuthCodePepper()

  if (configured.length < EMAIL_AUTH_CODE_PEPPER_MIN_LENGTH) {
    throw new Error(
      `EMAIL_AUTH_CODE_PEPPER must be at least ${EMAIL_AUTH_CODE_PEPPER_MIN_LENGTH} characters.`,
    )
  }
}
