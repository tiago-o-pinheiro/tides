import type { User } from '@prisma/client'
import { Value } from '@sinclair/typebox/value'
import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale } from '@tides/translations'
import {
  verifyPassword,
  verifyPasswordAgainstDecoy,
} from '../../../services/auth/password'
import { dispatchEmailAuthCode } from '../lib/dispatch-email-auth-code'
import { invalidEmailCredentialsError } from '../lib/email-auth-errors'
import { issueAuthSession } from '../lib/issue-auth-session'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { AuthSession, EmailLoginInput } from '../schemas/auth.schema'

export class EmailLoginUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (input: EmailLoginInput, log: FastifyBaseLogger): Promise<AuthSession> => {
    const decoded = Value.Decode(EmailLoginInput, input)
    const email = normalizeEmail(decoded.email)

    const user = await this.userRepository.getUnique({ where: { email } })

    // No row, or a provider-only row with no password: still pay for one key
    // derivation before answering, so the response time of a miss matches the
    // response time of a wrong password.
    if (!user || !user.passwordHash) {
      await verifyPasswordAgainstDecoy(decoded.password)
      throw invalidEmailCredentialsError()
    }

    const matches = await verifyPassword(decoded.password, user.passwordHash)
    if (!matches) throw invalidEmailCredentialsError()

    if (!user.emailVerifiedAt) {
      // The same 401 as a wrong password — that the account exists but is
      // unconfirmed is not something an unauthenticated caller may learn. The
      // code goes out anyway, so the person who does hold the password has
      // their next step waiting for them.
      void this.resendConfirmation({ ...user, passwordHash: user.passwordHash }, email, log)
      throw invalidEmailCredentialsError()
    }

    return issueAuthSession(user)
  }

  // Binds the hash the submitted password was just verified against — the one
  // password this caller has proved they know. Never the stored candidate of
  // whoever registered the address last.
  private resendConfirmation = (
    user: User & { passwordHash: string },
    email: string,
    log: FastifyBaseLogger,
  ): Promise<boolean> =>
    dispatchEmailAuthCode({
      userId: user.id,
      to: email,
      locale: normalizeLocale(user.language),
      purpose: 'verify',
      candidatePasswordHash: user.passwordHash,
      log,
    })
}
