import type { Models } from '@tides/models'
import { round1 } from './_admin-helpers'
import { isSmallSample } from './_admin-stat'

export const STICKINESS_DAYS = 7
export const CHECK_IN_MONTH_DAYS = 30

export const checkInMonthStickiness = (counts: {
  mau: number
  monthUserDays: number
}): Models.AdminCheckInMonthStickiness => {
  const averageDau = counts.monthUserDays / CHECK_IN_MONTH_DAYS
  return {
    pct: counts.mau === 0 ? null : round1((averageDau / counts.mau) * 100),
    smallSample: isSmallSample(counts.mau),
    averageDau: round1(averageDau),
  }
}

export const averageStickiness = (
  days: readonly Models.AdminStickinessDay[],
): Models.AdminStickiness => {
  const ratios = days.filter((day) => day.mau > 0).map((day) => day.dau / day.mau)
  const pct =
    ratios.length === 0
      ? null
      : round1((ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length) * 100)
  const peakMau = days.reduce((peak, day) => Math.max(peak, day.mau), 0)
  return { pct, smallSample: isSmallSample(peakMau), days: [...days] }
}

export const serverStickiness = (
  metricDays: readonly Models.AdminMetricDay[],
): Models.AdminStickiness => {
  const lastWeek = metricDays.slice(-STICKINESS_DAYS).map((day) => ({
    day: day.day,
    dau: day.serverDau,
    mau: day.serverMau,
  }))
  if (lastWeek.length < STICKINESS_DAYS) {
    return { pct: null, smallSample: true, days: lastWeek }
  }
  return averageStickiness(lastWeek)
}
