import { OAuth2Client } from 'google-auth-library'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../core/errors/domain-error'
import { asBoolean } from './claims'
import { authConfig } from './config'

export type VerifiedGoogleIdentity = {
  googleId: string
  email: string
  emailVerified: boolean
  name: string | null
}

let cachedClient: OAuth2Client | null = null
const client = (): OAuth2Client => {
  if (!cachedClient) {
    cachedClient = new OAuth2Client(authConfig.googleWebClientId())
  }
  return cachedClient
}

export const verifyGoogleIdToken = async (
  idToken: string,
): Promise<VerifiedGoogleIdentity> => {
  let ticket
  try {
    ticket = await client().verifyIdToken({
      idToken,
      audience: authConfig.googleWebClientId(),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown verification error'
    if (message.toLowerCase().includes('expired')) {
      throw new DomainError({
        code: 'GOOGLE_TOKEN_EXPIRED',
        message: 'This sign-in attempt has expired. Try again.',
        statusCode: StatusCodes.UNAUTHORIZED,
      })
    }
    if (message.toLowerCase().includes('audience')) {
      throw new DomainError({
        code: 'GOOGLE_AUDIENCE_MISMATCH',
        message: 'This sign-in was not intended for Tides.',
        statusCode: StatusCodes.UNAUTHORIZED,
      })
    }
    throw new DomainError({
      code: 'GOOGLE_TOKEN_INVALID',
      message: 'This sign-in could not be verified.',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  const payload = ticket.getPayload()
  if (!payload) {
    throw new DomainError({
      code: 'GOOGLE_TOKEN_INVALID',
      message: 'This sign-in could not be verified.',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  const { sub, email, name } = payload
  if (typeof sub !== 'string' || sub.length === 0) {
    throw new DomainError({
      code: 'GOOGLE_TOKEN_INVALID',
      message: 'Sign-in payload missing user identity.',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }
  if (typeof email !== 'string' || email.length === 0) {
    throw new DomainError({
      code: 'GOOGLE_EMAIL_MISSING',
      message: 'Google account did not share an email.',
      statusCode: StatusCodes.UNAUTHORIZED,
    })
  }

  return {
    googleId: sub,
    email: email.toLowerCase(),
    emailVerified: asBoolean(payload.email_verified),
    name: typeof name === 'string' && name.length > 0 ? name : null,
  }
}
