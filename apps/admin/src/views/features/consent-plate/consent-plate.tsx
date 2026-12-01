import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { SplitBar } from '../../../ui/split-bar'

export const ConsentPlate = () => {
  const query = useQuery(adminQueries.features)
  useReportSync('features', adminQueries.features.queryKey, query)

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="half"
      title="Awareness consent"
      subtitle="Every account, as things stand today."
      query={query}
      kind="lines"
      footer={<p className="t-meta">Withdrawing erases at once, so withdrawn people have no records left to count.</p>}
    >
      {(features) => (
        <SplitBar
          label="Awareness consent"
          hiddenTotal={features.accounts}
          parts={[
            { key: 'granted', label: 'Given and still on', value: features.awarenessConsent.granted, tone: 'data-1' },
            { key: 'withdrawn', label: 'Withdrawn (all time)', value: features.awarenessConsent.withdrawn, tone: 'data-4' },
            { key: 'never', label: 'Never given', value: features.awarenessConsent.never, tone: 'neutral' },
          ]}
        />
      )}
    </ChartPanel>
  )
}
