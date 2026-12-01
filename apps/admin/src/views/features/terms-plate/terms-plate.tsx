import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { SplitBar } from '../../../ui/split-bar'
import { termsVersionText } from '../feature-rows'

export const TermsPlate = () => {
  const query = useQuery(adminQueries.features)
  useReportSync('features', adminQueries.features.queryKey, query)
  const version = query.data ? termsVersionText(query.data.terms.currentVersion) : null

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="half"
      title="Current Terms and Privacy"
      subtitle={version}
      query={query}
      kind="lines"
      footer={
        <p className="t-meta">
          Counts accounts, not versions: someone who accepted an older version is not answered yet.
        </p>
      }
    >
      {(features) => (
        <SplitBar
          label={`Answers to ${termsVersionText(features.terms.currentVersion)}`}
          parts={[
            { key: 'accepted', label: 'Accepted', value: features.terms.acceptedCurrent, tone: 'data-1' },
            { key: 'pending', label: 'Not answered yet', value: features.terms.pending, tone: 'neutral' },
            { key: 'declined', label: 'Declined', value: features.terms.declined, tone: 'data-4' },
          ]}
        />
      )}
    </ChartPanel>
  )
}
