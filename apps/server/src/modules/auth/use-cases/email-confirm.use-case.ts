import type { User } from '@prisma/client'
import { Value } from '@sinclair/typebox/value'
import { verifyPassword } from '../../../services/auth/password'
import { enqueueMemoryBackfill } from '../../../services/memory-backfill/memory-backfill'
import {
  consumeEmailAuthToken,
  matchEmailAuthCode,
  spendCandidatePasswordAttempt,
  type MatchedEmailAuthToken,
} from '../lib/email-auth-token'
import {
  invalidEmailAuthCodeError,
  invalidEmailCredentialsError,
} from '../lib/email-auth-errors'
import { issueAuthSession } from '../lib/issue-auth-session'
import { normalizeEmail } from '../lib/normalize-email'
import { UserRepository } from '../repositories/user.repository'
import { AuthSession, EmailConfirmInput } from '../schemas/auth.schema'

type MatchedRegistration = MatchedEmailAuthToken & { userId: string }

export class EmailConfirmUseCase {
  private readonly userRepository = new UserRepository()

  // The moment a password account becomes real. Both halves are checked here:
  // the code proves the mailbox, and the password proves this is the same
  // person who asked for the code. Either one alone opens nothing.
  execute = async (input: EmailConfirmInput): Promise<AuthSession> => {
    const decoded = Value.Decode(EmailConfirmInput, input)
    const email = normalizeEmail(decoded.email)

    const matched = await this.matchPendingRegistration(email, decoded.code)
    if (!matched?.candidatePasswordHash) throw invalidEmailAuthCodeError()

    // Outside the transaction on purpose: a key derivation can wait behind the
    // concurrency bound, and a Prisma connection held for that long is how a
    // pool gets exhausted.
    const passwordMatches = await verifyPassword(
      decoded.password,
      matched.candidatePasswordHash,
    )
    if (!passwordMatches) {
      await this.spendPasswordAttempt(matched.id)
      // Distinct from the code error, and safely so: to reach this line the
      // caller already holds a valid code, so the distinction tells them only
      // what they know. It is what lets the confirm screen say which of its
      // two fields to fix. Login's single generic 401 is untouched.
      throw invalidEmailCredentialsError()
    }

    const confirmed = await this.openAccount(matched)
    if (!confirmed) throw invalidEmailAuthCodeError()

    // Fire-and-forget, only now that the account is real, and never awaited —
    // a slow enqueue must not touch the first sign-in's latency or outcome.
    void enqueueMemoryBackfill(confirmed.id, 'trial-start')

    return issueAuthSession(confirmed)
  }

  private matchPendingRegistration = (
    email: string,
    code: string,
  ): Promise<MatchedRegistration | null> => {
    return this.userRepository.transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { email } })
      if (!user || user.emailVerifiedAt || user.googleId || user.appleId) return null

      const matched = await matchEmailAuthCode(tx, user.id, 'verify', code)
      return matched ? { ...matched, userId: user.id } : null
    })
  }

  private spendPasswordAttempt = (tokenId: string): Promise<void> => {
    return this.userRepository.transaction(async (tx) => {
      await spendCandidatePasswordAttempt(tx, tokenId)
    })
  }

  private openAccount = (matched: MatchedRegistration): Promise<User | null> => {
    return this.userRepository.transaction(async (tx) => {
      const now = new Date()
      const consumed = await consumeEmailAuthToken(tx, matched.id)
      if (!consumed) return null

      return tx.user.update({
        where: { id: matched.userId },
        data: {
          passwordHash: matched.candidatePasswordHash,
          passwordUpdatedAt: now,
          emailVerifiedAt: now,
        },
      })
    })
  }
}
