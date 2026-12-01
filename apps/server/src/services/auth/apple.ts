import { createHash } from 'node:crypto'
import { StatusCodes } from 'http-status-codes'
import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from 'jose'
import { DomainError } from '../../core/errors/domain-error'
import { asBoolean } from './claims'
import { appleConfig } from './config'

export type VerifiedAppleIdentity = {
  appleId: string
  email: string | null
  emailVerified: boolean
  isPrivateEmail: boolean
}

const APPLE_ISSUER = 'https://appleid.apple.com'
const APPLE_KEYS_URL = `${APPLE_ISSUER}/auth/keys`
const APPLE_TOKEN_URL = `${APPLE_ISSUER}/auth/token`
const APPLE_REVOKE_URL = `${APPLE_ISSUER}/auth/revoke`
const CLIENT_SECRET_TTL_SECONDS = 15 * 60
const APPLE_JWKS_TIMEOUT_MS = 8000
const APPLE_HTTP_TIMEOUT_MS = 4000

// jose caches the key set and applies its own rate-limit cooldown, so this is
// created once and reused rather than re-fetched per sign-in. The timeout is
// generous: this call gates sign-in itself, so it must never falsely reject a
// valid token over a slow-but-fine network.
const appleJwks = createRemoteJWKSet(new URL(APPLE_KEYS_URL), {
  timeoutDuration: APPLE_JWKS_TIMEOUT_MS,
})

const unauthorized = (code: string, message: string): DomainError =>
  new DomainError({ code, message, statusCode: StatusCodes.UNAUTHORIZED })

const verificationError = (error: unknown): DomainError => {
  const code = (error as { code?: string } | null)?.code
  const claim = (error as { claim?: string } | null)?.claim
  const message = error instanceof Error ? error.message.toLowerCase() : ''

  if (code === 'ERR_JWT_EXPIRED' || message.includes('expired')) {
    return unauthorized('APPLE_TOKEN_EXPIRED', 'This sign-in attempt has expired. Try again.')
  }
  if (claim === 'aud' || message.includes('audience')) {
    return unauthorized('APPLE_AUDIENCE_MISMATCH', 'This sign-in was not intended for Tides.')
  }
  return unauthorized('APPLE_TOKEN_INVALID', 'This sign-in could not be verified.')
}

const sha256Hex = (value: string): string =>
  createHash('sha256').update(value).digest('hex')

export const verifyAppleIdentityToken = async (
  identityToken: string,
  rawNonce: string,
): Promise<VerifiedAppleIdentity> => {
  let payload: Record<string, unknown>
  try {
    const verified = await jwtVerify(identityToken, appleJwks, {
      issuer: APPLE_ISSUER,
      audience: appleConfig.bundleId(),
    })
    payload = verified.payload as Record<string, unknown>
  } catch (error) {
    throw verificationError(error)
  }

  // Only the digest is accepted. Tides is native-only: the client hashes the
  // nonce before handing it to Apple, so the claim is always the digest, and
  // requiring it means a replayer would need a SHA-256 preimage. Accepting a
  // claim equal to the submitted raw nonce would prove nothing — whoever holds
  // the token can read that value out of it and send it back.
  const nonceClaim = payload.nonce
  if (typeof nonceClaim !== 'string' || nonceClaim.length === 0) {
    throw unauthorized('APPLE_NONCE_MISMATCH', 'This sign-in could not be verified.')
  }
  if (nonceClaim !== sha256Hex(rawNonce)) {
    throw unauthorized('APPLE_NONCE_MISMATCH', 'This sign-in could not be verified.')
  }

  const sub = payload.sub
  if (typeof sub !== 'string' || sub.length === 0) {
    throw unauthorized('APPLE_TOKEN_INVALID', 'Sign-in payload missing user identity.')
  }

  const email = payload.email
  return {
    appleId: sub,
    email: typeof email === 'string' && email.length > 0 ? email.toLowerCase() : null,
    emailVerified: asBoolean(payload.email_verified),
    isPrivateEmail: asBoolean(payload.is_private_email),
  }
}

export const isAppleRevocationConfigured = (): boolean =>
  appleConfig.teamId() !== null &&
  appleConfig.keyId() !== null &&
  appleConfig.privateKey() !== null

const clientSecretJwt = async (): Promise<string | null> => {
  const teamId = appleConfig.teamId()
  const keyId = appleConfig.keyId()
  const privateKey = appleConfig.privateKey()
  if (!teamId || !keyId || !privateKey) return null

  const key = await importPKCS8(privateKey, 'ES256')
  const issuedAt = Math.floor(Date.now() / 1000)

  return new SignJWT({})
    .setProtectedHeader({ alg: 'ES256', kid: keyId })
    .setIssuer(teamId)
    .setAudience(APPLE_ISSUER)
    .setSubject(appleConfig.bundleId())
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + CLIENT_SECRET_TTL_SECONDS)
    .sign(key)
}

const withTimeout = (ms: number): { signal: AbortSignal; cancel: () => void } => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), ms)
  return { signal: controller.signal, cancel: () => clearTimeout(timer) }
}

const postToApple = async (
  url: string,
  fields: Record<string, string>,
  signal: AbortSignal,
): Promise<Response> => {
  return fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(fields).toString(),
    signal,
  })
}

// Never throws: a failed exchange costs us revoke-on-delete for this user, and
// that must not cost them their sign-in.
export const exchangeAppleAuthorizationCode = async (
  code: string,
): Promise<string | null> => {
  const { signal, cancel } = withTimeout(APPLE_HTTP_TIMEOUT_MS)
  try {
    const clientSecret = await clientSecretJwt()
    if (!clientSecret) return null

    const response = await postToApple(
      APPLE_TOKEN_URL,
      {
        grant_type: 'authorization_code',
        code,
        client_id: appleConfig.bundleId(),
        client_secret: clientSecret,
      },
      signal,
    )
    if (!response.ok) return null

    const body = (await response.json()) as { refresh_token?: unknown }
    return typeof body.refresh_token === 'string' && body.refresh_token.length > 0
      ? body.refresh_token
      : null
  } catch {
    return null
  } finally {
    cancel()
  }
}

export const revokeAppleRefreshToken = async (token: string): Promise<boolean> => {
  const { signal, cancel } = withTimeout(APPLE_HTTP_TIMEOUT_MS)
  try {
    const clientSecret = await clientSecretJwt()
    if (!clientSecret) return false

    const response = await postToApple(
      APPLE_REVOKE_URL,
      {
        token,
        token_type_hint: 'refresh_token',
        client_id: appleConfig.bundleId(),
        client_secret: clientSecret,
      },
      signal,
    )
    return response.ok
  } catch {
    return false
  } finally {
    cancel()
  }
}
