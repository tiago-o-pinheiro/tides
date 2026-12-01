import { Value } from '@sinclair/typebox/value'
import { normalizeLocale } from '@tides/translations'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import {
  exchangeAppleAuthorizationCode,
  verifyAppleIdentityToken,
  type VerifiedAppleIdentity,
} from '../../../services/auth/apple'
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
import { UserRepository } from '../repositories/user.repository'
import { AppleSignInInput, AuthSession } from '../schemas/auth.schema'

// Apple returns fullName only on the very first authorization; every later
// sign-in omits it. A stored name must survive that, and a name the user has
// since changed must win over the one Apple first handed us.
const nameFill = (
  storedName: string | null,
  fullName: string | undefined,
): { name?: string } => {
  if (!fullName) return {}
  if (storedName && storedName.trim().length > 0) return {}
  return { name: fullName }
}

export class AppleSignInUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (input: AppleSignInInput): Promise<AuthSession> => {
    const decoded = Value.Decode(AppleSignInInput, input)

    // Verification and the authorization-code exchange hit two independent
    // Apple endpoints; the exchange never throws (see its own comment), so a
    // verify rejection here never leaves an unhandled rejection behind.
    const [identity, appleRefreshToken] = await Promise.all([
      verifyAppleIdentityToken(decoded.identityToken, decoded.rawNonce),
      decoded.authorizationCode
        ? exchangeAppleAuthorizationCode(decoded.authorizationCode)
        : null,
    ])

    let result: Awaited<ReturnType<typeof this.findOrCreateUser>>
    try {
      result = await this.findOrCreateUser(identity, decoded, appleRefreshToken)
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      result = await this.findOrCreateUser(identity, decoded, appleRefreshToken)
    }

    // G1: fire-and-forget, only for a brand-new account, only after the
    // transaction that created it has resolved. Never awaited.
    if (result.created) void enqueueMemoryBackfill(result.user.id, 'trial-start')

    return issueAuthSession(result.user)
  }

  private findOrCreateUser = (
    identity: VerifiedAppleIdentity,
    input: AppleSignInInput,
    appleRefreshToken: string | null,
  ) => {
    return this.userRepository.transaction(async (tx) => {
      const existingByApple = await tx.user.findUnique({
        where: { appleId: identity.appleId },
      })
      if (existingByApple) {
        const data = {
          ...nameFill(existingByApple.name, input.fullName),
          ...(appleRefreshToken && !existingByApple.appleRefreshToken
            ? { appleRefreshToken }
            : {}),
        }
        if (Object.keys(data).length === 0) return { user: existingByApple, created: false }
        const updated = await tx.user.update({ where: { id: existingByApple.id }, data })
        return { user: updated, created: false }
      }

      if (!identity.email) {
        throw new DomainError({
          code: 'APPLE_EMAIL_MISSING',
          message: 'Apple did not share an email for this account.',
          statusCode: StatusCodes.UNAUTHORIZED,
        })
      }

      const existingByEmail = await tx.user.findUnique({
        where: { email: identity.email },
      })
      if (existingByEmail) {
        if (!identity.emailVerified) {
          throw new DomainError({
            code: 'APPLE_EMAIL_UNVERIFIED',
            message: 'This email is already in use and Apple has not verified it.',
            statusCode: StatusCodes.UNAUTHORIZED,
          })
        }
        const takeover = shouldProviderTakeOverRow(existingByEmail)
        const updated = await tx.user.update({
          where: { id: existingByEmail.id },
          data: {
            appleId: identity.appleId,
            ...(appleRefreshToken ? { appleRefreshToken } : {}),
            ...nameFill(existingByEmail.name, input.fullName),
            ...(takeover ? PASSWORD_TAKEOVER_DATA : {}),
          },
        })
        if (takeover) await clearTakenOverPasswordState(tx, existingByEmail.id)
        return { user: updated, created: false }
      }

      const created = await tx.user.create({
        data: {
          email: identity.email,
          appleId: identity.appleId,
          ...(appleRefreshToken ? { appleRefreshToken } : {}),
          ...(input.fullName ? { name: input.fullName } : {}),
          ...(input.locale ? { language: normalizeLocale(input.locale) } : {}),
          trialEndsAt: signUpTrialEndsAt(),
          foundingMember: tidesPlusConfig.freeWhileSmall(),
          ...newAccountTermsStamp(),
        },
      })
      return { user: created, created: true }
    })
  }
}
