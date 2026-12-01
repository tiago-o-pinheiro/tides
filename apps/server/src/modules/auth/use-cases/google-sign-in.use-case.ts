import { Value } from '@sinclair/typebox/value'
import { normalizeLocale } from '@tides/translations'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { verifyGoogleIdToken, type VerifiedGoogleIdentity } from '../../../services/auth/google'
import { UserRepository } from '../repositories/user.repository'
import { newAccountTermsStamp } from '../lib/new-account-terms-stamp'
import { signUpTrialEndsAt } from '../../../services/tides-plus/sign-up-trial'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { enqueueMemoryBackfill } from '../../../services/memory-backfill/memory-backfill'
import { issueAuthSession } from '../lib/issue-auth-session'
import {
  clearTakenOverPasswordState,
  PASSWORD_TAKEOVER_DATA,
  shouldProviderTakeOverRow,
} from '../lib/provider-password-takeover'
import { AuthSession, GoogleSignInInput } from '../schemas/auth.schema'

export class GoogleSignInUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (input: GoogleSignInInput): Promise<AuthSession> => {
    const decoded = Value.Decode(GoogleSignInInput, input)
    const identity = await verifyGoogleIdToken(decoded.idToken)

    let result: Awaited<ReturnType<typeof this.findOrCreateUser>>
    try {
      result = await this.findOrCreateUser(identity, decoded.locale)
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      result = await this.findOrCreateUser(identity, decoded.locale)
    }

    // G1: fire-and-forget, only for a brand-new account, only after the
    // transaction that created it has resolved. Never awaited — a slow or
    // failed enqueue must never touch sign-in latency or its outcome.
    if (result.created) void enqueueMemoryBackfill(result.user.id, 'trial-start')

    return issueAuthSession(result.user)
  }

  private findOrCreateUser = (identity: VerifiedGoogleIdentity, locale?: string) => {
    return this.userRepository.transaction(async (tx) => {
      const existingByGoogle = await tx.user.findUnique({
        where: { googleId: identity.googleId },
      })
      if (existingByGoogle) return { user: existingByGoogle, created: false }

      const existingByEmail = await tx.user.findUnique({
        where: { email: identity.email },
      })
      if (existingByEmail) {
        if (!identity.emailVerified) {
          throw new DomainError({
            code: 'GOOGLE_EMAIL_UNVERIFIED',
            message: 'This email is already in use and Google has not verified it.',
            statusCode: StatusCodes.UNAUTHORIZED,
          })
        }
        const takeover = shouldProviderTakeOverRow(existingByEmail)
        const updated = await tx.user.update({
          where: { id: existingByEmail.id },
          data: {
            googleId: identity.googleId,
            ...(takeover ? PASSWORD_TAKEOVER_DATA : {}),
          },
        })
        if (takeover) await clearTakenOverPasswordState(tx, existingByEmail.id)
        return { user: updated, created: false }
      }

      const created = await tx.user.create({
        data: {
          email: identity.email,
          googleId: identity.googleId,
          ...(identity.name ? { name: identity.name } : {}),
          ...(locale ? { language: normalizeLocale(locale) } : {}),
          trialEndsAt: signUpTrialEndsAt(),
          foundingMember: tidesPlusConfig.freeWhileSmall(),
          ...newAccountTermsStamp(),
        },
      })
      return { user: created, created: true }
    })
  }
}
