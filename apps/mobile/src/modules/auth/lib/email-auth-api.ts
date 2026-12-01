import { Models } from '@tides/models'
import { type SupportedLocale } from '@tides/translations'
import { apiClient } from '../../../core/services/auth'

const SKIP_AUTH = {
  ...({ __tidesSkipAuth: true } as unknown as Record<string, unknown>),
}

export const registerEmailAccount = async (
  body: Models.EmailRegisterInput,
): Promise<void> => {
  await apiClient.post<void, Models.EmailRegisterInput>(
    '/auth/email/register',
    body,
    SKIP_AUTH,
  )
}

export const confirmEmailAccount = (
  body: Models.EmailConfirmInput,
): Promise<Models.AuthSession> =>
  apiClient.post<Models.AuthSession, Models.EmailConfirmInput>(
    '/auth/email/confirm',
    body,
    SKIP_AUTH,
  )

export const signInWithEmail = (
  body: Models.EmailLoginInput,
): Promise<Models.AuthSession> =>
  apiClient.post<Models.AuthSession, Models.EmailLoginInput>(
    '/auth/email/login',
    body,
    SKIP_AUTH,
  )

export const requestPasswordReset = async (
  body: Models.EmailForgotPasswordInput,
): Promise<void> => {
  await apiClient.post<void, Models.EmailForgotPasswordInput>(
    '/auth/email/forgot',
    body,
    SKIP_AUTH,
  )
}

export const setNewPassword = async (
  body: Models.EmailResetPasswordInput,
): Promise<void> => {
  await apiClient.post<void, Models.EmailResetPasswordInput>(
    '/auth/email/reset',
    body,
    SKIP_AUTH,
  )
}

// Carries the password because the re-sent code is bound to it, exactly as
// registration binds it. An address alone cannot ask for one.
export const resendConfirmationCode = async (
  body: Models.EmailResendConfirmationInput,
): Promise<void> => {
  await apiClient.post<void, Models.EmailResendConfirmationInput>(
    '/auth/email/resend-confirmation',
    body,
    SKIP_AUTH,
  )
}

export type EmailAuthLocale = SupportedLocale
