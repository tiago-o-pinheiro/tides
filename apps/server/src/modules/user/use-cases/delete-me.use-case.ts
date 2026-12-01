import type { Prisma } from '@prisma/client'
import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { DomainError } from '../../../core/errors/domain-error'
import {
  isAppleRevocationConfigured,
  revokeAppleRefreshToken,
} from '../../../services/auth/apple'
import { UserRepository } from '../../auth/repositories/user.repository'

export class DeleteMeUseCase {
  private readonly userRepository = new UserRepository()

  execute = async (userId: string, log?: FastifyBaseLogger): Promise<void> => {
    await this.revokeAppleTokens(userId, log)

    try {
      await this.userRepository.delete({ where: { id: userId } })
    } catch (error) {
      const code = (error as { code?: string } | null)?.code
      if (code === 'P2025') return
      throw new DomainError({
        code: 'USER_DELETE_FAILED',
        message: "Couldn't delete the account just now.",
        statusCode: StatusCodes.INTERNAL_SERVER_ERROR,
      })
    }
  }

  executeIfStillDue = async (
    userId: string,
    where: Prisma.UserWhereInput,
    log?: FastifyBaseLogger,
  ): Promise<boolean> => {
    try {
      const deleted = await this.userRepository.delete({ where: { id: userId, AND: [where] } })
      await this.revokeAppleToken(userId, deleted.appleRefreshToken, log)
      return true
    } catch (error) {
      if ((error as { code?: string } | null)?.code === 'P2025') return false
      throw error
    }
  }

  // Apple requires the app to revoke its tokens on account deletion, but the
  // user's erasure right cannot be made contingent on Apple's uptime — a failed
  // revoke is logged and the deletion proceeds. Once the row is gone the token
  // is gone with it, so the revocation can never be retried; that is accepted
  // rather than held in a tombstone.
  private revokeAppleTokens = async (
    userId: string,
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    const user = await this.userRepository.getUnique({
      where: { id: userId },
      select: { appleRefreshToken: true },
    })
    await this.revokeAppleToken(userId, user?.appleRefreshToken, log)
  }

  private revokeAppleToken = async (
    userId: string,
    appleRefreshToken: string | null | undefined,
    log?: FastifyBaseLogger,
  ): Promise<void> => {
    if (!appleRefreshToken) return

    if (!isAppleRevocationConfigured()) {
      log?.error(
        `[user:delete] APPLE_REVOKE_FAILED user=${userId} reason=credentials-not-configured`,
      )
      return
    }

    const revoked = await revokeAppleRefreshToken(appleRefreshToken)
    if (!revoked) {
      log?.error(`[user:delete] APPLE_REVOKE_FAILED user=${userId} reason=apple-rejected`)
    }
  }
}
