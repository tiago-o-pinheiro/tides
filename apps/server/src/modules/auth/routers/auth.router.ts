import type { FastifyPluginCallback } from 'fastify'
import { authMiddleware } from '../../../services/auth/auth.middleware'
import { requireEmailAuthEnabled } from '../adapters/require-email-auth-enabled.adapter'
import { AuthHandler } from '../handlers/auth.handler'
import {
  AppleSignInDto,
  EmailConfirmDto,
  EmailForgotPasswordDto,
  EmailLoginDto,
  EmailRegisterDto,
  EmailResendConfirmationDto,
  EmailResetPasswordDto,
  GoogleSignInDto,
  LogoutDto,
  RefreshDto,
} from '../dtos/auth.dtos'

const PUBLIC_AUTH_RATE_LIMIT = { max: 10, timeWindow: '1 minute' } as const

// A provider sign-in costs a token verification; an email one costs a key
// derivation and, on four of these routes, an outbound email. These are
// tighter than the shared public limit because the work behind them is
// heavier and the abuse — credential stuffing, mailbox flooding — is cheaper.
// The per-address send throttle in `issueEmailAuthCode` is the other half, and
// the load-bearing one against mailbox flooding: these limits are per IP, and
// one address can be attacked from many. The send limit is therefore set where
// carrier NAT and shared office wifi do not trip it.
const EMAIL_LOGIN_RATE_LIMIT = { max: 5, timeWindow: '1 minute' } as const
const EMAIL_CONFIRM_RATE_LIMIT = { max: 10, timeWindow: '1 minute' } as const
const EMAIL_SEND_RATE_LIMIT = { max: 10, timeWindow: '1 hour' } as const
const EMAIL_RESET_RATE_LIMIT = { max: 5, timeWindow: '1 hour' } as const

// `requireEmailAuthEnabled` is attached route by route rather than as a plugin
// hook, because the provider routes share this plugin and must never inherit
// it: /google, /apple, /refresh and /logout carry every existing user and sit
// outside this lever entirely. The router spec asserts that every /email/*
// route carries the gate, so one added later cannot go ungated by omission.
export const authRouter: FastifyPluginCallback = (app, _opts, done) => {
  const handler = new AuthHandler()

  app.post(
    '/google',
    { schema: GoogleSignInDto, config: { rateLimit: PUBLIC_AUTH_RATE_LIMIT } },
    handler.googleSignIn,
  )
  app.post(
    '/apple',
    { schema: AppleSignInDto, config: { rateLimit: PUBLIC_AUTH_RATE_LIMIT } },
    handler.appleSignIn,
  )
  app.post(
    '/refresh',
    { schema: RefreshDto, config: { rateLimit: PUBLIC_AUTH_RATE_LIMIT } },
    handler.refresh,
  )

  app.post(
    '/email/register',
    {
      schema: EmailRegisterDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_SEND_RATE_LIMIT },
    },
    handler.emailRegister,
  )
  app.post(
    '/email/confirm',
    {
      schema: EmailConfirmDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_CONFIRM_RATE_LIMIT },
    },
    handler.emailConfirm,
  )
  app.post(
    '/email/login',
    {
      schema: EmailLoginDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_LOGIN_RATE_LIMIT },
    },
    handler.emailLogin,
  )
  app.post(
    '/email/forgot',
    {
      schema: EmailForgotPasswordDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_SEND_RATE_LIMIT },
    },
    handler.emailForgotPassword,
  )
  app.post(
    '/email/reset',
    {
      schema: EmailResetPasswordDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_RESET_RATE_LIMIT },
    },
    handler.emailResetPassword,
  )
  app.post(
    '/email/resend-confirmation',
    {
      schema: EmailResendConfirmationDto,
      onRequest: requireEmailAuthEnabled,
      config: { rateLimit: EMAIL_SEND_RATE_LIMIT },
    },
    handler.emailResendConfirmation,
  )

  app.post(
    '/logout',
    { schema: LogoutDto, preHandler: authMiddleware },
    handler.logout,
  )

  done()
}
