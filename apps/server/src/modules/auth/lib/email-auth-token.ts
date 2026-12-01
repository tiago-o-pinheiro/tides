import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { EMAIL_AUTH_CODE_LENGTH } from '@tides/models'
import { emailAuthCodePepper } from '../../../services/auth/config'
import { type TransactionClient } from '../../../core/entity-repository/entity.repository'
import { type EmailAuthPurpose } from '../../../services/email/messages'
import { EmailAuthTokenRepository } from '../repositories/email-auth-token.repository'

export const EMAIL_AUTH_CODE_TTL_MINUTES = 15
export const EMAIL_AUTH_CODE_TTL_MS = EMAIL_AUTH_CODE_TTL_MINUTES * 60 * 1000
export const EMAIL_AUTH_MAX_ATTEMPTS = 5
export const EMAIL_AUTH_MAX_PASSWORD_ATTEMPTS = 10
export const EMAIL_AUTH_RESEND_INTERVAL_MS = 5 * 60 * 1000
// A grace window past expiry, not a retention period: the rows are already
// useless by then, and the margin only covers clock skew and a missed sweep.
export const EMAIL_AUTH_TOKEN_RETENTION_MS = 24 * 60 * 60 * 1000

const CODE_UPPER_BOUND = 10 ** EMAIL_AUTH_CODE_LENGTH

// randomInt, never Math.random: a six-digit space is small enough that a
// predictable generator is a guessable code.
export const generateEmailAuthCode = (): string =>
  String(randomInt(0, CODE_UPPER_BOUND)).padStart(EMAIL_AUTH_CODE_LENGTH, '0')

// Keyed, not merely salted. The row's own id makes each digest unique, but a
// six-digit space is one million candidates: an unkeyed digest sitting beside
// its own salt in a leaked backup is solved in milliseconds. The pepper lives
// in the environment, which the database dump does not contain.
export const hashEmailAuthCode = (tokenId: string, code: string): string =>
  createHmac('sha256', emailAuthCodePepper()).update(`${tokenId}:${code}`).digest('hex')

const newTokenId = (): string => randomBytes(16).toString('base64url')

const equalsHash = (left: string, right: string): boolean => {
  if (left.length !== right.length) return false
  return timingSafeEqual(Buffer.from(left, 'utf8'), Buffer.from(right, 'utf8'))
}

// A row that carries no code, only the fact that something was mailed to this
// address. The two "you already have an account" notices issue no token, so
// without a marker they would sit behind the per-IP limit alone — and a
// stranger rotating IPs could have Tides mail a real person repeatedly.
export const EMAIL_AUTH_NOTICE_PURPOSE = 'notice'
export type EmailAuthTokenPurpose = EmailAuthPurpose | typeof EMAIL_AUTH_NOTICE_PURPOSE

const repository = new EmailAuthTokenRepository()

export const isEmailAuthSendThrottled = async (
  userId: string,
  purpose: EmailAuthTokenPurpose,
  now: Date = new Date(),
): Promise<boolean> => {
  const recent = await repository.getOne({
    where: {
      userId,
      purpose,
      createdAt: { gt: new Date(now.getTime() - EMAIL_AUTH_RESEND_INTERVAL_MS) },
    },
  })
  return recent !== null
}

// Reports whether an unsolicited notice may go out now, and records it if so.
// Expires at the end of the throttle window it enforces — it has nothing to say
// past that, and it is a record of a stranger's action against this address.
export const claimEmailNoticeSend = async (
  userId: string,
  now: Date = new Date(),
): Promise<boolean> => {
  if (await isEmailAuthSendThrottled(userId, EMAIL_AUTH_NOTICE_PURPOSE, now)) return false

  await repository.transaction(async (tx) => {
    await tx.emailAuthToken.deleteMany({
      where: { userId, purpose: EMAIL_AUTH_NOTICE_PURPOSE },
    })
    await tx.emailAuthToken.create({
      data: {
        id: newTokenId(),
        userId,
        purpose: EMAIL_AUTH_NOTICE_PURPOSE,
        codeHash: '',
        expiresAt: new Date(now.getTime() + EMAIL_AUTH_RESEND_INTERVAL_MS),
      },
    })
  })

  return true
}

// Returns the code to send, or null when this mailbox has already been written
// to inside the throttle window. The throttle keys on the address rather than
// the caller's IP, which is what an IP-only limit cannot do: mail-bombing one
// address from many IPs would otherwise pass every per-route limit.
export const issueEmailAuthCode = async (
  userId: string,
  purpose: EmailAuthPurpose,
  candidatePasswordHash: string | null = null,
): Promise<string | null> => {
  const now = new Date()
  if (await isEmailAuthSendThrottled(userId, purpose, now)) return null

  const code = generateEmailAuthCode()
  const id = newTokenId()

  await repository.transaction(async (tx) => {
    // Deleted, not marked spent: a kept row is a permanent record of when this
    // person confirmed an address or reset a password, which is behavioural
    // history Tides does not hold.
    await tx.emailAuthToken.deleteMany({ where: { userId, purpose } })
    await tx.emailAuthToken.create({
      data: {
        id,
        userId,
        purpose,
        codeHash: hashEmailAuthCode(id, code),
        candidatePasswordHash,
        expiresAt: new Date(now.getTime() + EMAIL_AUTH_CODE_TTL_MS),
      },
    })
  })

  return code
}

export type MatchedEmailAuthToken = {
  id: string
  candidatePasswordHash: string | null
}

// Reports whether the code was right, spending an attempt when it was not —
// but does not consume the token. A caller with a further check to make
// (confirm verifies a password against the token's candidate hash) must be
// able to fail that second check without destroying a code the person legibly
// holds, and must be able to do its key derivation outside this transaction.
//
// The attempt is spent only on a wrong code, and the read, the comparison and
// the increment share one transaction — so a caller that gives up mid-request
// cannot dodge the count, and a correct code does not cost a guess.
export const matchEmailAuthCode = async (
  tx: TransactionClient,
  userId: string,
  purpose: EmailAuthPurpose,
  code: string,
  now: Date = new Date(),
): Promise<MatchedEmailAuthToken | null> => {
  const token = await tx.emailAuthToken.findFirst({
    where: { userId, purpose },
    orderBy: { createdAt: 'desc' },
  })
  if (!token) return null

  if (token.expiresAt <= now) return null

  if (token.attempts >= EMAIL_AUTH_MAX_ATTEMPTS) {
    await tx.emailAuthToken.delete({ where: { id: token.id } })
    return null
  }

  if (!equalsHash(hashEmailAuthCode(token.id, code), token.codeHash)) {
    const spent = await tx.emailAuthToken.update({
      where: { id: token.id },
      data: { attempts: { increment: 1 } },
    })
    if (spent.attempts >= EMAIL_AUTH_MAX_ATTEMPTS) {
      await tx.emailAuthToken.delete({ where: { id: token.id } })
    }
    return null
  }

  return { id: token.id, candidatePasswordHash: token.candidatePasswordHash }
}

// Spends one of the password tries the code allows, and kills the token at the
// cap. Separate from the code counter so a mistyped password never costs the
// code itself.
export const spendCandidatePasswordAttempt = async (
  tx: TransactionClient,
  tokenId: string,
): Promise<void> => {
  const spent = await tx.emailAuthToken.update({
    where: { id: tokenId },
    data: { passwordAttempts: { increment: 1 } },
  })
  if (spent.passwordAttempts >= EMAIL_AUTH_MAX_PASSWORD_ATTEMPTS) {
    await tx.emailAuthToken.delete({ where: { id: tokenId } })
  }
}

// A delete rather than a flag, and the reported count is the race guard: two
// requests holding the same code cannot both come away believing they won it,
// because only one delete removes a row.
export const consumeEmailAuthToken = async (
  tx: TransactionClient,
  tokenId: string,
): Promise<boolean> => {
  const consumed = await tx.emailAuthToken.deleteMany({ where: { id: tokenId } })
  return consumed.count === 1
}

export const redeemEmailAuthCode = async (
  tx: TransactionClient,
  userId: string,
  purpose: EmailAuthPurpose,
  code: string,
  now: Date = new Date(),
): Promise<boolean> => {
  const matched = await matchEmailAuthCode(tx, userId, purpose, code, now)
  if (!matched) return false
  return consumeEmailAuthToken(tx, matched.id)
}

// The reason `@@index([expiresAt])` exists. Bounded, indexed, and run on a
// fixed interval rather than per request, so its cost does not grow with the
// number of users — only with the handful of live rows each one can have.
export const purgeExpiredEmailAuthTokens = async (
  now: Date = new Date(),
): Promise<number> => {
  const { count } = await repository.deleteMany({
    where: { expiresAt: { lt: new Date(now.getTime() - EMAIL_AUTH_TOKEN_RETENTION_MS) } },
  })
  return count
}
