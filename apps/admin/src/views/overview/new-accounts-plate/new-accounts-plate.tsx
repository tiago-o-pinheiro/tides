import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { WeekComparePlate } from '../week-compare-plate'

const SERIES_RANGE = 30

const signupDays = (growth: Models.AdminGrowth) => growth.signups.series

export const NewAccountsPlate = () => {
  const pulse = useQuery(adminQueries.pulse)
  const growthOptions = adminQueries.growth(SERIES_RANGE)
  const growth = useQuery(growthOptions)
  useReportSync('the overview', adminQueries.pulse.queryKey, pulse)
  useReportSync('new accounts', growthOptions.queryKey, growth)

  return (
    <WeekComparePlate
      title="New accounts"
      definitionId="new-accounts"
      unit={{ one: 'new account', other: 'new accounts' }}
      compare={pulse.data?.lastSevenDays.signups}
      compareState={pulse.data ? 'ready' : pulse.isError ? 'error' : 'loading'}
      onRetryCompare={() => void pulse.refetch()}
      query={growth}
      dailyCounts={signupDays}
    />
  )
}
