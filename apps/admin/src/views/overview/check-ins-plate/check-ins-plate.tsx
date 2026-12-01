import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { WeekComparePlate } from '../week-compare-plate'

const CHECK_IN_TREND = { days: 30, language: 'all', basis: 'checkins' } as const

const checkInDays = (exploration: Models.AdminExploration) =>
  exploration.trend.map((day) => ({ date: day.date, count: day.observations }))

export const CheckInsPlate = () => {
  const pulse = useQuery(adminQueries.pulse)
  const trendOptions = adminQueries.exploration(CHECK_IN_TREND)
  const trend = useQuery(trendOptions)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  useReportSync('check-ins', trendOptions.queryKey, trend)

  return (
    <WeekComparePlate
      title="Check-ins"
      definitionId="check-ins"
      unit={{ one: 'check-in', other: 'check-ins' }}
      compare={pulse.data?.lastSevenDays.checkIns}
      compareState={pulse.data ? 'ready' : pulse.isError ? 'error' : 'loading'}
      onRetryCompare={() => void pulse.refetch()}
      query={trend}
      dailyCounts={checkInDays}
    />
  )
}
