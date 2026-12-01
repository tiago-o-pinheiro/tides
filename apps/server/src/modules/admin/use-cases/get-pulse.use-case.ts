import type { Models } from '@tides/models'
import { AdminAiUsageRepository } from '../repositories/admin-ai-usage.repository'
import { AdminClientsRepository } from '../repositories/admin-clients.repository'
import { AdminPulseRepository } from '../repositories/admin-pulse.repository'
import { AdminStatsRepository } from '../repositories/admin-stats.repository'
import { MetricDayRepository } from '../repositories/metric-day.repository'
import { MS_PER_DAY } from './_admin-helpers'
import { ADMIN_CLIENT_ACTIVE_DAYS, oldestPerPlatform } from './_admin-semver'
import { adminStat } from './_admin-stat'
import {
  CHECK_IN_MONTH_DAYS,
  STICKINESS_DAYS,
  averageStickiness,
  checkInMonthStickiness,
  serverStickiness,
} from './_admin-stickiness'
import { addDays, dayKeyOf, daysBetween, utcDayStart } from './_admin-window'

export const TIDES_PLUS_REACTIVATION_MAU = 500
export const TIDES_PLUS_REACTIVATION_DEADLINE = '2027-03-01'
const METRIC_HISTORY_DAYS = 90
const FALLBACK_PREVIOUS_DAYS = 7

export class GetPulseUseCase {
  private readonly statsRepository = new AdminStatsRepository()
  private readonly pulseRepository = new AdminPulseRepository()
  private readonly metricDayRepository = new MetricDayRepository()
  private readonly clientsRepository = new AdminClientsRepository()
  private readonly aiUsageRepository = new AdminAiUsageRepository()

  execute = async (now: Date = new Date()): Promise<Models.AdminPulse> => {
    const today = utcDayStart(now)
    const since = (days: number): Date => new Date(now.getTime() - days * MS_PER_DAY)

    const [
      serverActive,
      checkInActive,
      checkInDays,
      metricDays,
      metricHistoryStartsOn,
      rollingWeek,
      versionUsers,
      aiTotals,
      fallbackToday,
      fallbackPrev7d,
    ] = await Promise.all([
      this.statsRepository.getActiveUserCounts(since(1), since(7), since(30)),
      this.pulseRepository.getCheckInActiveCounts(dayKeyOf(today), CHECK_IN_MONTH_DAYS),
      this.pulseRepository.getCheckInStickinessDays(
        dayKeyOf(addDays(today, -STICKINESS_DAYS)),
        STICKINESS_DAYS,
      ),
      this.metricDayRepository.getSeries(dayKeyOf(addDays(today, -(METRIC_HISTORY_DAYS - 1)))),
      this.metricDayRepository.getFirstDayKey(),
      this.pulseRepository.getRollingWeekCounts(since(7), since(14)),
      this.clientsRepository.getLatestBuildUsers(since(ADMIN_CLIENT_ACTIVE_DAYS)),
      this.aiUsageRepository.getCallTotals(dayKeyOf(addDays(today, -6))),
      this.aiUsageRepository.getFallbackTotals(today, null),
      this.aiUsageRepository.getFallbackTotals(addDays(today, -FALLBACK_PREVIOUS_DAYS), today),
    ])

    const deadline = new Date(`${TIDES_PLUS_REACTIVATION_DEADLINE}T00:00:00.000Z`)

    return {
      asOf: now.toISOString(),
      trigger: {
        definition: 'server-active-30d',
        monthlyActiveUsers: serverActive.mau,
        threshold: TIDES_PLUS_REACTIVATION_MAU,
        deadline: TIDES_PLUS_REACTIVATION_DEADLINE,
        daysRemaining: Math.max(0, daysBetween(today, deadline)),
      },
      serverActive: {
        definition: 'session-last-used-rolling-24h-7d-30d',
        dau: adminStat(serverActive.dau),
        wau: adminStat(serverActive.wau),
        mau: adminStat(serverActive.mau),
      },
      checkInActive: {
        definition: 'check-in-local-day-today-7d-30d',
        dau: adminStat(checkInActive.dau),
        wau: adminStat(checkInActive.wau),
        mau: adminStat(checkInActive.mau),
      },
      stickiness: {
        checkIn: averageStickiness(checkInDays),
        server: serverStickiness(metricDays),
        checkInMonth: checkInMonthStickiness(checkInActive),
      },
      lastSevenDays: {
        window: 'rolling-7d',
        signups: { current: rollingWeek.signupsCurrent, previous: rollingWeek.signupsPrevious },
        checkIns: { current: rollingWeek.checkInsCurrent, previous: rollingWeek.checkInsPrevious },
      },
      attention: {
        oldestActiveVersions: oldestPerPlatform(versionUsers).map((row) => ({
          platform: row.platform,
          appVersion: row.appVersion,
          users: adminStat(row.users),
        })),
        aiCallsLast7d: aiTotals.calls,
        aiFailuresLast7d: aiTotals.failures,
        fallbackToday,
        fallbackPrev7d,
      },
      metricDays,
      metricHistoryStartsOn,
    }
  }
}
