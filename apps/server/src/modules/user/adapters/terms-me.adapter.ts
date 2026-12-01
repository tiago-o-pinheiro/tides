export type TermsColumns = {
  termsAcceptedVersion?: string | null
  termsDeclinedAt?: Date | null
}

export const termsMeFields = (user: TermsColumns): { termsAcceptedVersion: string | null; termsDeclinedAt: string | null } => ({
  termsAcceptedVersion: user.termsAcceptedVersion ?? null,
  termsDeclinedAt: user.termsDeclinedAt ? user.termsDeclinedAt.toISOString() : null,
})
