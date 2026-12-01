import { createHash } from 'node:crypto'
import type { FastifyBaseLogger } from 'fastify'
import { buildWeeklySkySnapshot } from '@tides/insights'
import { buildWeeklySkyPrompt } from '../../../services/weekly-sky-image/build-weekly-sky-prompt'
import { generateWeeklySkyImage } from '../../../services/weekly-sky-image/openai-image-client'
import { screenWeeklySkyImage } from '../../../services/weekly-sky-image/screen-weekly-sky-image'
import { SKY_MOTIF_TABLE } from '../../../services/weekly-sky-image/sky-motif-table'
import { loadSkyStyleReferences } from '../../../services/weekly-sky-image/sky-style-references'
import { weeklySkyImageConfig } from '../../../services/weekly-sky-image/weekly-sky-image-config'
import {
  WEEKLY_SKY_IMAGE_MAX_ATTEMPTS,
  WeeklySkyImageRepository,
} from '../repositories/weekly-sky-image.repository'

export type EnsureWeeklySkyImageResult = 'ready' | 'skipped' | 'failed'

export const WEEKLY_SKY_IMAGE_BACKOFF_MS = [
  30 * 60 * 1000,
  60 * 60 * 1000,
  2 * 60 * 60 * 1000,
] as const

const IMAGE_WIDTH = 1536
const IMAGE_HEIGHT = 1024
const IMAGE_CONTENT_TYPE = 'image/webp'
const SCREEN_TIMEOUT_MS = 90_000
const GENERATION_DEADLINE_MS = 5 * 60 * 1000

const repository = new WeeklySkyImageRepository()

const backoffAfter = (attempts: number, now: Date): Date | null => {
  const delay = WEEKLY_SKY_IMAGE_BACKOFF_MS[attempts - 1]
  return delay === undefined ? null : new Date(now.getTime() + delay)
}

const failWeek = async (
  weekKey: string,
  attempts: number,
  reason: string,
  now: Date,
  log: FastifyBaseLogger,
): Promise<EnsureWeeklySkyImageResult> => {
  await repository.markFailed(weekKey, reason, backoffAfter(attempts, now))
  if (attempts >= WEEKLY_SKY_IMAGE_MAX_ATTEMPTS) {
    log.error(
      { event: 'weekly_sky_image.exhausted', weekKey, attempts, reason },
      'Weekly sky image exhausted',
    )
  } else {
    log.warn(
      { event: 'weekly_sky_image.failed', weekKey, attempts, reason },
      'Weekly sky image attempt failed',
    )
  }
  return 'failed'
}

export const ensureWeeklySkyImage = async (
  weekKey: string,
  now: Date,
  log: FastifyBaseLogger,
): Promise<EnsureWeeklySkyImageResult> => {
  if (weeklySkyImageConfig.mode() === 'off') return 'skipped'

  const claim = await repository.claim(weekKey, now)
  if (!claim.claimed) return 'skipped'
  const { attempts } = claim

  try {
    const snapshot = buildWeeklySkySnapshot(weekKey)
    const prompt = buildWeeklySkyPrompt(snapshot, SKY_MOTIF_TABLE)
    const references = await loadSkyStyleReferences()
    const generated = await generateWeeklySkyImage({
      prompt,
      references,
      signal: AbortSignal.timeout(GENERATION_DEADLINE_MS),
    })
    if (generated === null) return await failWeek(weekKey, attempts, 'generation_failed', now, log)

    const verdict = await screenWeeklySkyImage(
      generated.bytes,
      AbortSignal.timeout(SCREEN_TIMEOUT_MS),
    )
    if (verdict === 'violation' || verdict === 'unavailable') {
      return await failWeek(weekKey, attempts, `screen_${verdict}`, now, log)
    }

    const isStored = await repository.markReady(weekKey, generated.bytes, {
      contentType: IMAGE_CONTENT_TYPE,
      width: IMAGE_WIDTH,
      height: IMAGE_HEIGHT,
      sha8: createHash('sha256').update(generated.bytes).digest('hex').slice(0, 8),
      promptText: prompt,
      snapshotJson: snapshot,
      model: generated.model,
      now,
    })
    if (!isStored) return 'skipped'
    log.info(
      { event: 'weekly_sky_image.ready', weekKey, bytes: generated.bytes.byteLength },
      'Weekly sky image ready',
    )
    return 'ready'
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'unknown_error'
    return failWeek(weekKey, attempts, reason, now, log)
  }
}
