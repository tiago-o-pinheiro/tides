import { createHash, randomBytes } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { ACCESS_TOKEN_TTL_SECONDS, ADMIN_TOKEN_TTL_SECONDS, authConfig } from './config'

const encodedSecret = (): Uint8Array => new TextEncoder().encode(authConfig.jwtSecret())

export const signAccessToken = async (
  userId: string,
  tokenVersion: number,
): Promise<string> => {
  return new SignJWT({ tv: tokenVersion })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TOKEN_TTL_SECONDS}s`)
    .sign(encodedSecret())
}

export const verifyAccessToken = async (
  token: string,
): Promise<{ userId: string; tokenVersion: number }> => {
  const { payload } = await jwtVerify(token, encodedSecret(), { algorithms: ['HS256'] })
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Access token missing subject')
  }
  const tokenVersion = typeof payload.tv === 'number' ? payload.tv : 0
  return { userId: payload.sub, tokenVersion }
}

export const signAdminToken = async (email: string): Promise<string> => {
  return new SignJWT({ adm: true })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(email)
    .setIssuedAt()
    .setExpirationTime(`${ADMIN_TOKEN_TTL_SECONDS}s`)
    .sign(encodedSecret())
}

export const verifyAdminToken = async (token: string): Promise<{ email: string }> => {
  const { payload } = await jwtVerify(token, encodedSecret(), { algorithms: ['HS256'] })
  if (payload.adm !== true) {
    throw new Error('Token is not an admin token')
  }
  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Admin token missing subject')
  }
  return { email: payload.sub }
}

// Unverified by design: the signature is never checked, so a forged token can
// claim any sub, including another user's real id. Never use this to gate
// access to a resource or to key anything an attacker could abuse by
// impersonating another user's identity (e.g. rate-limit buckets) — for that,
// use verifyAccessToken.
export const decodeTokenSubjectUnverified = (token: string): string | null => {
  const payloadSegment = token.split('.')[1]
  if (payloadSegment === undefined) return null
  try {
    const payload = JSON.parse(
      Buffer.from(payloadSegment, 'base64url').toString('utf8'),
    ) as { sub?: unknown }
    return typeof payload.sub === 'string' && payload.sub.length > 0 ? payload.sub : null
  } catch {
    return null
  }
}

export const signRefreshToken = (): { token: string; hash: string } => {
  const token = randomBytes(32).toString('base64url')
  return { token, hash: hashToken(token) }
}

export const hashToken = (raw: string): string => {
  return createHash('sha256').update(raw).digest('hex')
}
