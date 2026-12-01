import type { User } from '@prisma/client'
import { Value } from '@sinclair/typebox/value'
import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale, type SupportedLocale } from '@tides/translations'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'
import { hashPassword, validatePassword } from '../../../services/auth/password'
import { sendEmail } from '../../../services/email/email'
import {
  buildAccountExistsPasswordMessage,
  buildAccountExistsProviderMessage,
  PROVIDER_LABELS,
  type ProviderLabel,
} from '../../../services/email/messages'
import { newAccountTermsStamp } from '../lib/new-account-terms-stamp'
import { signUpTrialEndsAt } from '../../../services/tides-plus/sign-up-trial'
import { tidesPlusConfig } from '../../../services/tides-plus/config'
import { dispatchEmailAuthCode } from '../lib/dispatch-email-auth-code'
import { passwordRejectedError } from '../lib/email-auth-errors'
import { claimEmailNoticeSend } from '../lib/email-auth-token'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { EmailRegisterInput } from '../schemas/auth.schema'

const providerLabel = (user: User): ProviderLabel | null => {
  if (user.appleId) return PROVIDER_LABELS.apple
  if (user.googleId) return PROVIDER_LABELS.google
  return null
}

export class EmailRegisterUseCase {
  private readonly userRepository = new UserRepository()

  // Answers nothing about the address. Every branch below ends in the same
  // empty 204, and the password is hashed before the lookup so every branch
  // also pays for exactly one key derivation — the response reveals neither
  // by content nor by timing whether an account was already here.
  execute = async (input: EmailRegisterInput, log: FastifyBaseLogger): Promise<void> => {
    const decoded = Value.Decode(EmailRegisterInput, input)
    const email = normalizeEmail(decoded.email)

    const policy = validatePassword(decoded.password, email)
    if (!policy.accepted) throw passwordRejectedError(policy.rejection)

    const candidatePasswordHash = await hashPassword(decoded.password)
    const locale = normalizeLocale(decoded.locale)

    try {
      await this.registerOrNotify(email, candidatePasswordHash, locale, log)
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
      await this.registerOrNotify(email, candidatePasswordHash, locale, log)
    }
  }

  // The password never lands on the user here. It rides the verify token, so
  // the account can only ever open on a password typed by whoever also holds
  // the mailbox — see `EmailAuthToken.candidatePasswordHash`.
  private registerOrNotify = async (
    email: string,
    candidatePasswordHash: string,
    locale: SupportedLocale,
    log: FastifyBaseLogger,
  ): Promise<void> => {
    const existing = await this.userRepository.getUnique({ where: { email } })

    if (!existing) {
      const created = await this.userRepository.create({
        data: {
          email,
          language: locale,
          emailRegistrationStartedAt: new Date(),
          trialEndsAt: signUpTrialEndsAt(),
          foundingMember: tidesPlusConfig.freeWhileSmall(),
          ...newAccountTermsStamp(),
        },
      })
      // Not a real account until the mailbox answers, so no memory backfill
      // here — that fires on confirmation.
      await dispatchEmailAuthCode({
        userId: created.id,
        to: email,
        locale,
        purpose: 'verify',
        candidatePasswordHash,
        log,
      })
      return
    }

    const existingLocale = normalizeLocale(existing.language)
    const provider = providerLabel(existing)

    if (provider) {
      // Throttled per address like every other outbound message: the person
      // receiving this did not ask for it, and a stranger rotating IPs must not
      // be able to have Tides mail them repeatedly.
      if (await claimEmailNoticeSend(existing.id)) {
        void sendEmail(
          buildAccountExistsProviderMessage({ to: email, locale: existingLocale, provider }),
          log,
        )
      }
      return
    }

    if (existing.emailVerifiedAt) {
      if (!existing.passwordHash) {
        log.warn(
          { event: 'auth.email.register.orphan-row', userId: existing.id },
          'Registration matched a confirmed row with no provider and no password',
        )
        return
      }
      if (await claimEmailNoticeSend(existing.id)) {
        void sendEmail(
          buildAccountExistsPasswordMessage({ to: email, locale: existingLocale }),
          log,
        )
      }
      return
    }

    // Unconfirmed and provider-less. Claimable only if this flow made it: a
    // legacy row that nobody can sign into is not ours to hand out, and the
    // verify tokens cannot answer that — they are deleted on use and on expiry.
    if (!existing.emailRegistrationStartedAt && !existing.passwordHash) {
      log.warn(
        { event: 'auth.email.register.orphan-row', userId: existing.id },
        'Registration matched a row with no provider, no password and no pending code',
      )
      return
    }

    // The newest registration wins: issuing consumes the outstanding token, so
    // the password just typed is the one that can complete the confirmation.
    await dispatchEmailAuthCode({
      userId: existing.id,
      to: email,
      locale: existingLocale,
      purpose: 'verify',
      candidatePasswordHash,
      log,
    })
  }
}
