import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import { languageRows } from '../feature-rows'

export const LanguagePlate = () => {
  const query = useQuery(adminQueries.features)
  useReportSync('features', adminQueries.features.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="half"
      title="Language"
      subtitle="Every account. A Catalan phone reads Tides in Spanish."
      query={query}
      kind="lines"
      isEmpty={(features) => features.accounts === 0}
      emptyText="No accounts yet."
    >
      {(features) => (
        <CategoryBars label="Accounts by language" rows={languageRows(features.languages)} total={features.accounts} />
      )}
    </ChartPanel>
  )
}
