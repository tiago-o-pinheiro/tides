import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatLanguageName } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import { rangeText } from '../../../ui/period-control'

interface LanguagePlateProps {
  range: Models.AdminRange
}

export const LanguagePlate = ({ range }: LanguagePlateProps) => {
  const options = adminQueries.growth(range)
  const query = useQuery(options)
  useReportSync('growth', options.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      title="Language"
      query={query}
      kind="lines"
      isEmpty={(growth) => growth.signups.total.value === 0}
      emptyText={`No new accounts in ${rangeText(range)}.`}
      footer={<p className="t-meta">New accounts only. Everyone's language is in Features.</p>}
    >
      {(growth) => {
        const rows = [...growth.languages]
          .sort((left, right) => right.count - left.count)
          .map((entry) => ({ key: entry.key, label: formatLanguageName(entry.key), count: entry.count }))
        return (
          <CategoryBars
            label="New accounts by language"
            rows={rows}
            total={rows.reduce((sum, row) => sum + row.count, 0)}
          />
        )
      }}
    </ChartPanel>
  )
}
