import { StatusCodes } from 'http-status-codes'
import { clientSupports } from '../../../core/client-capability/client-capability'
import { withoutNatalDisclosure } from '../../../core/client-capability/restrict-astrology'
import type { FastifyHandler } from '../../../core/types/fastify.types'
import type { FastifyRequest } from 'fastify'
import type { Models } from '@tides/models'
import { AppleSignInUseCase } from '../use-cases/apple-sign-in.use-case'
import { EmailConfirmUseCase } from '../use-cases/email-confirm.use-case'
import { EmailForgotPasswordUseCase } from '../use-cases/email-forgot-password.use-case'
import { EmailLoginUseCase } from '../use-cases/email-login.use-case'
import { EmailRegisterUseCase } from '../use-cases/email-register.use-case'
import { EmailResendConfirmationUseCase } from '../use-cases/email-resend-confirmation.use-case'
import { EmailResetPasswordUseCase } from '../use-cases/email-reset-password.use-case'
import { GoogleSignInUseCase } from '../use-cases/google-sign-in.use-case'
import { LogoutUseCase } from '../use-cases/logout.use-case'
import { RefreshUseCase } from '../use-cases/refresh.use-case'
import {
  type AppleSignInDto,
  type EmailConfirmDto,
  type EmailForgotPasswordDto,
  type EmailLoginDto,
  type EmailRegisterDto,
  type EmailResendConfirmationDto,
  type EmailResetPasswordDto,
  type GoogleSignInDto,
  type LogoutDto,
  type RefreshDto,
} from '../dtos/auth.dtos'

const sessionFor = (
  request: FastifyRequest,
  session: Models.AuthSession,
): Models.AuthSession =>
  clientSupports(request, 'astrology')
    ? session
    : { ...session, user: withoutNatalDisclosure(session.user) }

export class AuthHandler {
  googleSignIn: FastifyHandler<typeof GoogleSignInDto> = async (request, reply) => {
    const session = await new GoogleSignInUseCase().execute(request.body)
    reply.code(StatusCodes.OK).send(sessionFor(request, session))
  }

  appleSignIn: FastifyHandler<typeof AppleSignInDto> = async (request, reply) => {
    const session = await new AppleSignInUseCase().execute(request.body)
    reply.code(StatusCodes.OK).send(sessionFor(request, session))
  }

  refresh: FastifyHandler<typeof RefreshDto> = async (request, reply) => {
    const tokens = await new RefreshUseCase().execute(request.body, request.log)
    reply.code(StatusCodes.OK).send(tokens)
  }

  emailRegister: FastifyHandler<typeof EmailRegisterDto> = async (request, reply) => {
    await new EmailRegisterUseCase().execute(request.body, request.log)
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  emailConfirm: FastifyHandler<typeof EmailConfirmDto> = async (request, reply) => {
    const session = await new EmailConfirmUseCase().execute(request.body)
    reply.code(StatusCodes.OK).send(sessionFor(request, session))
  }

  emailLogin: FastifyHandler<typeof EmailLoginDto> = async (request, reply) => {
    const session = await new EmailLoginUseCase().execute(request.body, request.log)
    reply.code(StatusCodes.OK).send(sessionFor(request, session))
  }

  emailForgotPassword: FastifyHandler<typeof EmailForgotPasswordDto> = async (request, reply) => {
    await new EmailForgotPasswordUseCase().execute(request.body, request.log)
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  emailResetPassword: FastifyHandler<typeof EmailResetPasswordDto> = async (request, reply) => {
    await new EmailResetPasswordUseCase().execute(request.body)
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  emailResendConfirmation: FastifyHandler<typeof EmailResendConfirmationDto> = async (
    request,
    reply,
  ) => {
    await new EmailResendConfirmationUseCase().execute(request.body, request.log)
    reply.code(StatusCodes.NO_CONTENT).send()
  }

  logout: FastifyHandler<typeof LogoutDto> = async (request, reply) => {
    await new LogoutUseCase().execute(request.user.id)
    reply.code(StatusCodes.NO_CONTENT).send()
  }
}
