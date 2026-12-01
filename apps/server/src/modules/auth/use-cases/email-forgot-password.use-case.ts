import { Value } from '@sinclair/typebox/value'
import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale } from '@tides/translations'
import { burnDecoyDerivation } from '../../../services/auth/password'
import { dispatchEmailAuthCode } from '../lib/dispatch-email-auth-code'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { EmailForgotPasswordInput } from '../schemas/auth.schema'

export class EmailForgotPasswordUseCase {
  private readonly userRepository = new UserRepository()

  // A reset code exists only for a confirmed password account. Every other
  // address — unknown, provider-only, registered but never confirmed — ends
  // here silently, with the same empty response.
  //
  // This is the endpoint whose whole purpose is to refuse the question "does
  // this address have a Tides account", so it must not answer it with a
  // stopwatch. One key derivation runs before the lookup, on every path, and
  // dominates the remaining difference; the outbound send is not awaited, so
  // the hit branch no longer sits through an HTTP round-trip the miss skips.
  execute = async (
    input: EmailForgotPasswordInput,
    log: FastifyBaseLogger,
  ): Promise<void> => {
    const decoded = Value.Decode(EmailForgotPasswordInput, input)
    const email = normalizeEmail(decoded.email)

    await burnDecoyDerivation()

    const user = await this.userRepository.getUnique({ where: { email } })
    if (!user || !user.passwordHash || !user.emailVerifiedAt) return

    await dispatchEmailAuthCode({
      userId: user.id,
      to: email,
      locale: normalizeLocale(user.language),
      purpose: 'reset',
      log,
    })
  }
}
