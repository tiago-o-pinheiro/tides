import { Value } from '@sinclair/typebox/value'
import type { FastifyBaseLogger } from 'fastify'
import { StatusCodes } from 'http-status-codes'
import { type TransactionClient } from '../../../core/entity-repository/entity.repository'
import { DomainError } from '../../../core/errors/domain-error'
import { REFRESH_TOKEN_TTL_SECONDS } from '../../../services/auth/config'
import { hashToken, signAccessToken, signRefreshToken } from '../../../services/auth/jwt'
import { SessionRepository } from '../repositories/session.repository'
import { AuthTokenPair, RefreshInput } from '../schemas/auth.schema'

export class RefreshUseCase {
  private readonly sessionRepository = new SessionRepository()
  private log: FastifyBaseLogger | undefined

  execute = async (
    input: RefreshInput,
    log?: FastifyBaseLogger,
  ): Promise<AuthTokenPair> => {
    this.log = log
    const { refreshToken } = Value.Decode(RefreshInput, input)
    const incomingHash = hashToken(refreshToken)

    const now = new Date()
    const rotated = await this.sessionRepository.transaction(async (tx) => {
      const existing = await tx.session.findUnique({
        where: { refreshTokenHash: incomingHash },
      })
      if (!existing || existing.expiresAt <= now) return null

      if (existing.revokedAt) {
        await this.revokeFamily(tx, existing.userId, now)
        this.log?.warn(
          `[auth:refresh] revoked-token reuse for user=${existing.userId}; family revoked`,
        )
        return null
      }

      const claimed = await tx.session.updateMany({
        where: { id: existing.id, revokedAt: null },
        data: { revokedAt: now },
      })
      if (claimed.count !== 1) {
        this.log?.warn(
          `[auth:refresh] lost rotation race for user=${existing.userId}; retry required`,
        )
        return null
      }

      const { token: newRefreshToken, hash: newRefreshHash } = signRefreshToken()
      await tx.session.create({
        data: {
          userId: existing.userId,
          refreshTokenHash: newRefreshHash,
          expiresAt: new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000),
        },
      })

      const user = await tx.user.findUnique({
        where: { id: existing.userId },
        select: { tokenVersion: true },
      })

      return {
        userId: existing.userId,
        refreshToken: newRefreshToken,
        tokenVersion: user?.tokenVersion ?? 0,
      }
    })

    if (!rotated) {
      throw new DomainError({
        code: 'SESSION_INVALID',
        message: 'This session is no longer active. Please sign in again.',
        statusCode: StatusCodes.UNAUTHORIZED,
      })
    }

    const accessToken = await signAccessToken(rotated.userId, rotated.tokenVersion)
    return { accessToken, refreshToken: rotated.refreshToken }
  }

  private revokeFamily = async (
    tx: TransactionClient,
    userId: string,
    now: Date,
  ): Promise<void> => {
    await tx.session.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: now },
    })
    await tx.user.update({
      where: { id: userId },
      data: { tokenVersion: { increment: 1 } },
    })
  }
}
