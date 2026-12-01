import { Value } from '@sinclair/typebox/value'
import { hashPassword, validatePassword } from '../../../services/auth/password'
import { redeemEmailAuthCode } from '../lib/email-auth-token'
import {
  invalidEmailAuthCodeError,
  passwordRejectedError,
} from '../lib/email-auth-errors'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { EmailResetPasswordInput } from '../schemas/auth.schema'

export class EmailResetPasswordUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (input: EmailResetPasswordInput): Promise<void> => {
    const decoded = Value.Decode(EmailResetPasswordInput, input)
    const email = normalizeEmail(decoded.email)

    const policy = validatePassword(decoded.password, email)
    if (!policy.accepted) throw passwordRejectedError(policy.rejection)

    const passwordHash = await hashPassword(decoded.password)

    const reset = await this.writeNewPassword(email, decoded.code, passwordHash)
    if (!reset) throw invalidEmailAuthCodeError()
  }

  // A reset ends every session on every device. The tokenVersion bump is what
  // authMiddleware actually checks, so it is the part that invalidates access
  // tokens already in the wild; deleting the Session rows stops the refresh
  // tokens from minting new ones.
  private writeNewPassword = (
    email: string,
    code: string,
    passwordHash: string,
  ): Promise<boolean> => {
    return this.userRepository.transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { email } })
      if (!user || !user.passwordHash || !user.emailVerifiedAt) return false

      const redeemed = await redeemEmailAuthCode(tx, user.id, 'reset', code)
      if (!redeemed) return false

      await tx.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          passwordUpdatedAt: new Date(),
          tokenVersion: { increment: 1 },
        },
      })
      await tx.session.deleteMany({ where: { userId: user.id } })

      return true
    })
  }
}
