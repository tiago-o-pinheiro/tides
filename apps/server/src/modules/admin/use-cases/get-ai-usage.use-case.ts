import type { Models } from '@tides/models'
import { SURFACE_FAMILY, isAiSurface } from '../../../services/ai/effort'
import {
  AdminAiUsageRepository,
  type AdminAiUsageDayRow,
} from '../repositories/admin-ai-usage.repository'
import { AdminPulseRepository } from '../repositories/admin-pulse.repository'
import { AI_MODEL_PRICES, PRICES_AS_OF, SPEND_BASIS, roundUsd, spendUsd } from './_ai-prices'
import { isSmallSample } from './_admin-stat'
import { ADMIN_DEFAULT_RANGE_DAYS, trailingDaysWindow } from './_admin-window'

export const AI_PROJECTION_USERS = 1000
export const AI_PROJECTION_WINDOW_DAYS = 30

type UsageSum = Omit<Models.AdminAiModelUsage, 'provider' | 'model'>

const sumUsage = (rows: readonly AdminAiUsageDayRow[]): { sum: UsageSum; unpricedModels: string[] } => {
  const unpriced = new Set<string>()
  let spend = 0
  const sum = { calls: 0, failures: 0, promptTokens: 0, completionTokens: 0, audioSeconds: 0 }
  for (const row of rows) {
    sum.calls += row.calls
    sum.failures += row.failures
    sum.promptTokens += row.promptTokens
    sum.completionTokens += row.completionTokens
    sum.audioSeconds += row.audioSeconds
    const rowSpend = spendUsd(row.model, row.promptTokens, row.completionTokens, row.audioSeconds)
    if (rowSpend === null) unpriced.add(row.model)
    else spend += rowSpend
  }
  return {
    sum: { ...sum, spendUsd: unpriced.size > 0 ? null : roundUsd(spend) },
    unpricedModels: [...unpriced].sort(),
  }
}

const byModelOf = (rows: readonly AdminAiUsageDayRow[]): Models.AdminAiModelUsage[] => {
  const groups = new Map<string, { provider: string; model: string; rows: AdminAiUsageDayRow[] }>()
  for (const row of rows) {
    const key = `${row.provider}/${row.model}`
    const group = groups.get(key) ?? { provider: row.provider, model: row.model, rows: [] }
    group.rows.push(row)
    groups.set(key, group)
  }
  return [...groups.values()].map(({ provider, model, rows: groupRows }) => ({
    provider,
    model,
    ...sumUsage(groupRows).sum,
  }))
}

export class GetAiUsageUseCase {
  private readonly aiUsageRepository = new AdminAiUsageRepository()
  private readonly pulseRepository = new AdminPulseRepository()

  execute = async (
    query: Models.AdminRangeQuery,
    now: Date = new Date(),
  ): Promise<Models.AdminAiUsage> => {
    const range = query.range ?? ADMIN_DEFAULT_RANGE_DAYS
    const window = trailingDaysWindow(range, now)
    const projectionWindow = trailingDaysWindow(AI_PROJECTION_WINDOW_DAYS, now)

    const [days, projectionDays, fallback, checkIns, usageHistoryStartsOn] = await Promise.all([
      this.aiUsageRepository.getUsageDays(window.startDay),
      this.aiUsageRepository.getUsageDays(projectionWindow.startDay),
      this.aiUsageRepository.getFallbackDays(window.start),
      this.pulseRepository.getCheckInActiveCounts(window.endDay, AI_PROJECTION_WINDOW_DAYS),
      this.aiUsageRepository.getFirstDayKey(),
    ])

    const projectionSpend = sumUsage(projectionDays).sum.spendUsd
    const spendPerUser =
      projectionSpend === null || checkIns.mau === 0 ? null : projectionSpend / checkIns.mau
    const usage = sumUsage(days)

    return {
      asOf: now.toISOString(),
      range,
      window: { startDay: window.startDay, endDay: window.endDay },
      pricesAsOf: PRICES_AS_OF,
      spendBasis: SPEND_BASIS,
      prices: [...AI_MODEL_PRICES].map(([model, price]) => ({ model, ...price })),
      days: days.map((row) => ({
        ...row,
        family: isAiSurface(row.surface) ? SURFACE_FAMILY[row.surface] : null,
        spendUsd: spendUsd(row.model, row.promptTokens, row.completionTokens, row.audioSeconds),
      })),
      byModel: byModelOf(days),
      totals: { ...usage.sum, unpricedModels: usage.unpricedModels },
      fallback,
      projection: {
        users: AI_PROJECTION_USERS,
        windowDays: AI_PROJECTION_WINDOW_DAYS,
        spendUsd: projectionSpend,
        checkInMau: checkIns.mau,
        perUserUsd: spendPerUser === null ? null : roundUsd(spendPerUser),
        projectedUsd: spendPerUser === null ? null : roundUsd(spendPerUser * AI_PROJECTION_USERS),
        smallSample: isSmallSample(checkIns.mau),
        usageHistoryStartsOn,
      },
    }
  }
}
