import type { FastifyBaseLogger } from 'fastify'
import { normalizeLocale } from '@tides/translations'
import { resolveCurrentLunarStation } from '@tides/astro'
import { UserRepository } from '../../auth/repositories/user.repository'
import { InsightItemRepository } from '../repositories/insight-item.repository'
import type { InsightItem } from '../schemas/insight.schema'
import { encodeInsight } from './_encode-insight'
import { moonRecurrenceWindowKey } from './_moon-recurrence'
import {
  MOON_RECURRENCE_CADENCE,
  ResolveMoonRecurrenceUseCase,
} from './resolve-moon-recurrence.use-case'

export type GetMoonRecurrenceCardInput = {
  userId: string
  requestedLocale?: string | undefined
  now?: Date
  log?: FastifyBaseLogger | undefined
}

/**
 * The row is otherwise only written on check-in, so a user who opens Notice on
 * a station-entry day without writing would have nothing to read. Resolving on
 * the read path is free on the ~87% of days no station is occurring:
 * `resolveCurrentLunarStation` is pure astronomy and answers before any query.
 */
export class GetMoonRecurrenceCardUseCase {
  private readonly userRepository = new UserRepository()
  private readonly insightRepository = new InsightItemRepository()
  private readonly resolveMoonRecurrence = new ResolveMoonRecurrenceUseCase()

  execute = async ({
    userId,
    requestedLocale,
    now,
    log,
  }: GetMoonRecurrenceCardInput): Promise<InsightItem | null> => {
    try {
      const at = now ?? new Date()
      const current = resolveCurrentLunarStation(at)
      if (current === null) return null

      const user = await this.userRepository.getUnique({
        where: { id: userId },
        select: { language: true },
      })
      if (!user) return null

      const locale = normalizeLocale(requestedLocale ?? user.language)

      const context = await this.resolveMoonRecurrence.execute({ userId, locale, now: at, log })
      if (context === null || !context.eligible.recurrence) return null

      const row = await this.insightRepository.getOne({
        where: {
          userId,
          cadence: MOON_RECURRENCE_CADENCE,
          weeklyWindowKey: moonRecurrenceWindowKey(current),
        },
      })
      if (!row) return null

      return encodeInsight(row)
    } catch (err) {
      log?.error({ err }, '[moon-recurrence:serve] card failed; serving the page without it')
      return null
    }
  }
}
