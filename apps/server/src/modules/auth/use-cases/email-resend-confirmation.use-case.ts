import { Value } from '@sinclair/typebox/value'
import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale } from '@tides/translations'
import { hashPassword, validatePassword } from '../../../services/auth/password'
import { dispatchEmailAuthCode } from '../lib/dispatch-email-auth-code'
import { passwordRejectedError } from '../lib/email-auth-errors'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { EmailResendConfirmationInput } from '../schemas/auth.schema'

export class EmailResendConfirmationUseCase {
  private readonly userRepository = new UserRepository()

  // Sends the code again for a registration that has not been confirmed, bound
  // to the password submitted here rather than to whatever was registered last.
  // Reusing the stored candidate would give a person who never registered a
  // code bound to a stranger's password: unusable by anyone, and it would spend
  // the per-address window that their own registration then needs.
  //
  // The key derivation happens before the lookup, so a miss costs what a hit
  // costs and the timing says nothing about whether the address is known.
  execute = async (
    input: EmailResendConfirmationInput,
    log: FastifyBaseLogger,
  ): Promise<void> => {
    const decoded = Value.Decode(EmailResendConfirmationInput, input)
    const email = normalizeEmail(decoded.email)

    const policy = validatePassword(decoded.password, email)
    if (!policy.accepted) throw passwordRejectedError(policy.rejection)

    const candidatePasswordHash = await hashPassword(decoded.password)

    const user = await this.userRepository.getUnique({ where: { email } })
    if (!user || user.emailVerifiedAt || user.googleId || user.appleId) return
    if (!user.emailRegistrationStartedAt && !user.passwordHash) return

    await dispatchEmailAuthCode({
      userId: user.id,
      to: email,
      locale: normalizeLocale(user.language),
      purpose: 'verify',
      candidatePasswordHash,
      log,
    })
  }
}
