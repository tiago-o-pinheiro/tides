import { describe, it, expect, vi, beforeEach } from 'vitest'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { asBoolean } from '../../../services/auth/claims'

const verifyGoogleIdTokenMock = vi.fn()
const signAdminTokenMock = vi.fn(async () => 'admin-token')

vi.mock('../../../services/auth/google', () => ({
  verifyGoogleIdToken: verifyGoogleIdTokenMock,
}))

vi.mock('../../../services/auth/jwt', () => ({
  signAdminToken: signAdminTokenMock,
}))

const { AdminAuthUseCase } = await import('./admin-auth.use-case')

const ADMIN_EMAIL = 'admin@tides.app'
const OUTSIDER_EMAIL = 'stranger@example.com'

const identityFor = (email: string, emailVerified: boolean) => ({
  googleId: 'google-1',
  email,
  emailVerified,
  name: 'Admin',
})

const captureRejection = async (): Promise<DomainError> => {
  try {
    await new AdminAuthUseCase().execute({ idToken: 'id-token' })
  } catch (error) {
    return error as DomainError
  }
  throw new Error('Expected the use-case to reject, but it resolved.')
}

beforeEach(() => {
  vi.clearAllMocks()
  process.env.ADMIN_EMAILS = ADMIN_EMAIL
})

describe('[AdminAuthUseCase] verified admin', () => {
  it('Given a verified email on the admin list, should mint and return an admin token', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(ADMIN_EMAIL, true))

    const result = await new AdminAuthUseCase().execute({ idToken: 'id-token' })

    expect(result).toEqual({ token: 'admin-token' })
    expect(signAdminTokenMock).toHaveBeenCalledExactlyOnceWith(ADMIN_EMAIL)
  })

  it('Given the submitted id token, should verify it before trusting any claim on it', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(ADMIN_EMAIL, true))

    await new AdminAuthUseCase().execute({ idToken: 'id-token' })

    expect(verifyGoogleIdTokenMock).toHaveBeenCalledExactlyOnceWith('id-token')
  })

  it('Given Google verification fails, should propagate and never mint a token', async () => {
    verifyGoogleIdTokenMock.mockRejectedValue(
      new DomainError({
        code: 'GOOGLE_TOKEN_INVALID',
        message: 'This sign-in could not be verified.',
        statusCode: StatusCodes.UNAUTHORIZED,
      }),
    )

    const rejection = await captureRejection()

    expect(rejection.code).toBe('GOOGLE_TOKEN_INVALID')
    expect(signAdminTokenMock).not.toHaveBeenCalled()
  })
})

describe('[AdminAuthUseCase] unverified admin email', () => {
  it('Given an admin-listed email with emailVerified false, should never mint a token', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(ADMIN_EMAIL, false))

    const rejection = await captureRejection()

    expect(rejection.code).toBe('FORBIDDEN')
    expect(rejection.statusCode).toBe(StatusCodes.FORBIDDEN)
    expect(signAdminTokenMock).not.toHaveBeenCalled()
  })

  it('Given an admin-listed email whose email_verified claim is absent, should never mint a token', async () => {
    const absentClaim = asBoolean(undefined)
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(ADMIN_EMAIL, absentClaim))

    const rejection = await captureRejection()

    expect(absentClaim).toBe(false)
    expect(rejection.code).toBe('FORBIDDEN')
    expect(signAdminTokenMock).not.toHaveBeenCalled()
  })
})

describe('[AdminAuthUseCase] rejection shapes are indistinguishable', () => {
  it('Given a verified non-admin email, should reject without minting a token', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(OUTSIDER_EMAIL, true))

    const rejection = await captureRejection()

    expect(rejection.code).toBe('FORBIDDEN')
    expect(signAdminTokenMock).not.toHaveBeenCalled()
  })

  it('Given an unverified admin and a verified outsider, should reject with the identical error', async () => {
    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(ADMIN_EMAIL, false))
    const unverifiedAdmin = await captureRejection()

    verifyGoogleIdTokenMock.mockResolvedValue(identityFor(OUTSIDER_EMAIL, true))
    const verifiedOutsider = await captureRejection()

    expect({
      code: unverifiedAdmin.code,
      message: unverifiedAdmin.message,
      statusCode: unverifiedAdmin.statusCode,
    }).toEqual({
      code: verifiedOutsider.code,
      message: verifiedOutsider.message,
      statusCode: verifiedOutsider.statusCode,
    })
    expect(unverifiedAdmin.message).not.toMatch(/verif/i)
  })
})
