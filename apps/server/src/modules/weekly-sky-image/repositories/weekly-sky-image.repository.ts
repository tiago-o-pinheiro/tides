import type { Prisma } from '@prisma/client'
import { EntityRepository } from '../../../core/entity-repository/entity.repository'
import { isUniqueConstraintError } from '../../../core/errors/prisma-error'

export const WEEKLY_SKY_IMAGE_MAX_ATTEMPTS = 4
export const WEEKLY_SKY_IMAGE_STALE_CLAIM_MS = 15 * 60 * 1000

export type WeeklySkyImageStatus = 'generating' | 'ready' | 'failed' | 'withdrawn'

export type WeeklySkyImageClaim = { claimed: true; attempts: number } | { claimed: false }

export type WeeklySkyImageReadyMeta = {
  contentType: string
  width: number
  height: number
  sha8: string
  promptText: string
  snapshotJson: Prisma.InputJsonValue
  model: string
  now: Date
}

const STATUS_SELECT = {
  weekKey: true,
  status: true,
  byteLength: true,
  contentType: true,
  sha8: true,
  attempts: true,
  nextAttemptAt: true,
  claimedAt: true,
  readyAt: true,
} as const

const NOT_CLAIMED: WeeklySkyImageClaim = { claimed: false }

export class WeeklySkyImageRepository extends EntityRepository<
  'weeklySkyImage',
  Record<string, never>
> {
  constructor() {
    super('weeklySkyImage', {})
  }

  getStatus = (weekKey: string) => this.getUnique({ where: { weekKey }, select: STATUS_SELECT })

  getImage = (weekKey: string) =>
    this.getUnique({
      where: { weekKey },
      select: { image: true, contentType: true, sha8: true, status: true },
    })

  claim = async (weekKey: string, now: Date): Promise<WeeklySkyImageClaim> => {
    try {
      await this.create({
        data: { weekKey, status: 'generating', attempts: 1, claimedAt: now },
      })
      return { claimed: true, attempts: 1 }
    } catch (error) {
      if (!isUniqueConstraintError(error)) throw error
    }

    const row = await this.getStatus(weekKey)
    if (row === null) return NOT_CLAIMED
    if (row.attempts >= WEEKLY_SKY_IMAGE_MAX_ATTEMPTS) return NOT_CLAIMED

    const isStaleGeneration =
      row.status === 'generating' &&
      row.claimedAt !== null &&
      now.getTime() - row.claimedAt.getTime() >= WEEKLY_SKY_IMAGE_STALE_CLAIM_MS
    const isRetryableFailure = row.status === 'failed'
    if (!isStaleGeneration && !isRetryableFailure) return NOT_CLAIMED
    if (row.nextAttemptAt !== null && row.nextAttemptAt.getTime() > now.getTime()) {
      return NOT_CLAIMED
    }

    const { count } = await this.updateMany({
      where: { weekKey, status: row.status, attempts: row.attempts },
      data: { status: 'generating', attempts: { increment: 1 }, claimedAt: now },
    })
    return count === 1 ? { claimed: true, attempts: row.attempts + 1 } : NOT_CLAIMED
  }

  markReady = async (weekKey: string, bytes: Buffer, meta: WeeklySkyImageReadyMeta) => {
    const { count } = await this.updateMany({
      where: { weekKey, status: 'generating' },
      data: {
        status: 'ready',
        image: bytes,
        byteLength: bytes.byteLength,
        contentType: meta.contentType,
        width: meta.width,
        height: meta.height,
        sha8: meta.sha8,
        promptText: meta.promptText,
        snapshotJson: meta.snapshotJson,
        model: meta.model,
        readyAt: meta.now,
        nextAttemptAt: null,
        lastError: null,
      },
    })
    return count === 1
  }

  markFailed = async (weekKey: string, error: string, nextAttemptAt: Date | null) => {
    const { count } = await this.updateMany({
      where: { weekKey, status: 'generating' },
      data: { status: 'failed', lastError: error.slice(0, 500), nextAttemptAt },
    })
    return count === 1
  }
}
