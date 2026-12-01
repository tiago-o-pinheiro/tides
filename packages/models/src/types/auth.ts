import { Type, type Static } from '@sinclair/typebox'
import { LegacyLanguageInput, User } from './user'

export const GoogleSignInInput = Type.Object({
  idToken: Type.String({ minLength: 1 }),
  locale: Type.Optional(LegacyLanguageInput),
})
export type GoogleSignInInput = Static<typeof GoogleSignInInput>

export const AppleSignInInput = Type.Object({
  identityToken: Type.String({ minLength: 1 }),
  rawNonce: Type.String({ minLength: 1 }),
  authorizationCode: Type.Optional(Type.String({ minLength: 1 })),
  fullName: Type.Optional(Type.String({ minLength: 1, maxLength: 200 })),
  locale: Type.Optional(LegacyLanguageInput),
})
export type AppleSignInInput = Static<typeof AppleSignInInput>

export const RefreshInput = Type.Object({
  refreshToken: Type.String({ minLength: 1 }),
})
export type RefreshInput = Static<typeof RefreshInput>

export const AuthTokenPair = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
})
export type AuthTokenPair = Static<typeof AuthTokenPair>

export const AuthSession = Type.Object({
  accessToken: Type.String(),
  refreshToken: Type.String(),
  user: User,
})
export type AuthSession = Static<typeof AuthSession>

export const EMAIL_PASSWORD_MIN_LENGTH = 10
export const EMAIL_PASSWORD_MAX_LENGTH = 200
export const EMAIL_AUTH_CODE_LENGTH = 6
export const EMAIL_AUTH_CODE_TTL_MINUTES = 15
export const EMAIL_AUTH_RESEND_INTERVAL_MS = 5 * 60 * 1000
export const EMAIL_AUTH_MAX_ATTEMPTS = 5

const EmailAddressInput = Type.String({ format: 'email', minLength: 3, maxLength: 320 })

const NewPasswordInput = Type.String({
  minLength: EMAIL_PASSWORD_MIN_LENGTH,
  maxLength: EMAIL_PASSWORD_MAX_LENGTH,
})

// Deliberately wider than NewPasswordInput: a sign-in attempt with a password
// shorter than the policy must fail as wrong credentials, not as a validation
// error, or the 400/401 split tells an attacker which rule they broke.
const SubmittedPasswordInput = Type.String({ minLength: 1, maxLength: EMAIL_PASSWORD_MAX_LENGTH })

const EmailAuthCodeInput = Type.String({
  minLength: EMAIL_AUTH_CODE_LENGTH,
  maxLength: EMAIL_AUTH_CODE_LENGTH,
  pattern: `^[0-9]{${EMAIL_AUTH_CODE_LENGTH}}$`,
})

export const EmailRegisterInput = Type.Object({
  email: EmailAddressInput,
  password: NewPasswordInput,
  locale: Type.Optional(LegacyLanguageInput),
})
export type EmailRegisterInput = Static<typeof EmailRegisterInput>

export const EmailConfirmInput = Type.Object({
  email: EmailAddressInput,
  code: EmailAuthCodeInput,
  password: SubmittedPasswordInput,
})
export type EmailConfirmInput = Static<typeof EmailConfirmInput>

export const EmailLoginInput = Type.Object({
  email: EmailAddressInput,
  password: SubmittedPasswordInput,
})
export type EmailLoginInput = Static<typeof EmailLoginInput>

export const EmailForgotPasswordInput = Type.Object({
  email: EmailAddressInput,
  locale: Type.Optional(LegacyLanguageInput),
})
export type EmailForgotPasswordInput = Static<typeof EmailForgotPasswordInput>

export const EmailResetPasswordInput = Type.Object({
  email: EmailAddressInput,
  code: EmailAuthCodeInput,
  password: NewPasswordInput,
})
export type EmailResetPasswordInput = Static<typeof EmailResetPasswordInput>

// Carries the password, like registration does. A resend that reused whatever
// password was last registered for the address would hand the person a code
// bound to a stranger's password — usable by nobody, and it would burn the
// per-address window on the way.
export const EmailResendConfirmationInput = Type.Object({
  email: EmailAddressInput,
  password: NewPasswordInput,
  locale: Type.Optional(LegacyLanguageInput),
})
export type EmailResendConfirmationInput = Static<typeof EmailResendConfirmationInput>
