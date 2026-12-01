import { Value } from '@sinclair/typebox/value'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { adminEmails } from '../../../services/auth/config'
import { verifyGoogleIdToken } from '../../../services/auth/google'
import { signAdminToken } from '../../../services/auth/jwt'
import { AdminAuthInput, type AdminAuthResult } from '../schemas/admin.schema'

export class AdminAuthUseCase {
  execute = async (input: AdminAuthInput): Promise<AdminAuthResult> => {
    const decoded = Value.Decode(AdminAuthInput, input)
    const identity = await verifyGoogleIdToken(decoded.idToken)

    const isAuthorizedAdmin = adminEmails().has(identity.email) && identity.emailVerified

    if (!isAuthorizedAdmin) {
      throw new DomainError({
        code: 'FORBIDDEN',
        message: 'This account is not authorized for the admin dashboard.',
        statusCode: StatusCodes.FORBIDDEN,
      })
    }

    const token = await signAdminToken(identity.email)
    return { token }
  }
}
