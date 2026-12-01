import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import { lensRows } from '../feature-rows'

export const LensPlate = () => {
  const query = useQuery(adminQueries.features)
  useReportSync('features', adminQueries.features.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="half"
      title="Reflection lens"
      subtitle="Every account. Gestalt is the default."
      query={query}
      kind="lines"
      isEmpty={(features) => features.accounts === 0}
      emptyText="No accounts yet."
    >
      {(features) => (
        <CategoryBars label="Accounts by reflection lens" rows={lensRows(features.reflectionLenses)} total={features.accounts} />
      )}
    </ChartPanel>
  )
}
