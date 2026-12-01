import { type TransactionClient } from '../../../core/entity-repository/entity.repository'

type ProviderLinkCandidate = {
  googleId?: string | null
  appleId?: string | null
  passwordHash?: string | null
  emailVerifiedAt?: Date | null
  emailRegistrationStartedAt?: Date | null
}

// Adopting a row found by email is safe only while every row was made by a
// verified provider. Email registration breaks that: anyone can register an
// address they do not hold and wait for the real owner to arrive through
// Google or Apple. Unless the pending registration is cleared, the stranger's
// password would activate on the victim's account.
//
// DO NOT loosen this to `emailVerifiedAt === null`. That column is new and is
// null on every row that predates it — which is every Google and Apple user in
// production. A predicate that reads only the null would take over the whole
// user base at their next sign-in, clearing state and bumping `tokenVersion`,
// which signs everyone out. Positive evidence of an email registration is
// required, and the absence of any provider id is part of that evidence.
export const shouldProviderTakeOverRow = (user: ProviderLinkCandidate): boolean => {
  if (user.emailVerifiedAt) return false
  if (user.googleId || user.appleId) return false
  return Boolean(user.emailRegistrationStartedAt) || Boolean(user.passwordHash)
}

export const PASSWORD_TAKEOVER_DATA = {
  passwordHash: null,
  passwordUpdatedAt: null,
  emailRegistrationStartedAt: null,
  tokenVersion: { increment: 1 },
} as const

export const clearTakenOverPasswordState = async (
  tx: TransactionClient,
  userId: string,
): Promise<void> => {
  await tx.emailAuthToken.deleteMany({ where: { userId } })
  await tx.session.deleteMany({ where: { userId } })
}
