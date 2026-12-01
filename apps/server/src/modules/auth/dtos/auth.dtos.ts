import { Type } from '@sinclair/typebox'
import {
  AppleSignInInput,
  AuthSession,
  AuthTokenPair,
  EmailConfirmInput,
  EmailForgotPasswordInput,
  EmailLoginInput,
  EmailRegisterInput,
  EmailResendConfirmationInput,
  EmailResetPasswordInput,
  GoogleSignInInput,
  RefreshInput,
} from '../schemas/auth.schema'

export const GoogleSignInDto = {
  tags: ['Auth'],
  description:
    'Exchange a verified Google ID token for an access + refresh token pair and the user.',
  body: GoogleSignInInput,
  response: { 200: AuthSession },
} as const

export const AppleSignInDto = {
  tags: ['Auth'],
  description:
    'Exchange a verified Apple identity token for an access + refresh token pair and the user.',
  body: AppleSignInInput,
  response: { 200: AuthSession },
} as const

export const RefreshDto = {
  tags: ['Auth'],
  description: 'Rotate a refresh token: returns a new access + refresh token pair.',
  body: RefreshInput,
  response: { 200: AuthTokenPair },
} as const

export const LogoutDto = {
  tags: ['Auth'],
  description: 'Revoke every active session for the authenticated user.',
  response: { 204: Type.Null() },
} as const

export const EmailRegisterDto = {
  tags: ['Auth'],
  description:
    'Begin an email + password account. Always answers 204: the response never reveals whether the address is already in use.',
  body: EmailRegisterInput,
  response: { 204: Type.Null() },
} as const

export const EmailConfirmDto = {
  tags: ['Auth'],
  description:
    'Confirm an address with the six-digit code and open the account: returns an access + refresh token pair and the user.',
  body: EmailConfirmInput,
  response: { 200: AuthSession },
} as const

export const EmailLoginDto = {
  tags: ['Auth'],
  description:
    'Exchange an email and password for an access + refresh token pair and the user.',
  body: EmailLoginInput,
  response: { 200: AuthSession },
} as const

export const EmailForgotPasswordDto = {
  tags: ['Auth'],
  description:
    'Request a password-recovery code. Always answers 204, whether or not the address has an account.',
  body: EmailForgotPasswordInput,
  response: { 204: Type.Null() },
} as const

export const EmailResetPasswordDto = {
  tags: ['Auth'],
  description:
    'Set a new password with a recovery code. Ends every session on every device.',
  body: EmailResetPasswordInput,
  response: { 204: Type.Null() },
} as const

export const EmailResendConfirmationDto = {
  tags: ['Auth'],
  description:
    'Send the confirmation code again, bound to the password submitted here. Always answers 204, whether or not the address has an unconfirmed registration.',
  body: EmailResendConfirmationInput,
  response: { 204: Type.Null() },
} as const
