import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import type { ExplorationChoice } from '../mood-sky-choices'
import { signRows } from '../mood-sky-text'

interface SunSignsPlateProps {
  choice: ExplorationChoice
}

export const SunSignsPlate = ({ choice }: SunSignsPlateProps) => {
  const options = adminQueries.exploration(choice)
  const query = useQuery(options)
  useReportSync('mood and sky', options.queryKey, query)
  const eligible = query.data?.current.signEligibleUsers ?? 0

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="narrow"
      title="Sun signs"
      badge={eligible > 0 && isSmallSample(eligible) ? 'directional' : null}
      subtitle="People with an eligible chart, counted once, in zodiac order."
      query={query}
      kind="lines"
      isEmpty={(exploration) => exploration.current.signEligibleUsers === 0}
      emptyText="No one in this period has an eligible chart."
    >
      {(exploration) => (
        <CategoryBars
          label="Sun signs of people with an eligible chart"
          rows={signRows(exploration.current)}
          total={exploration.current.signEligibleUsers}
        />
      )}
    </ChartPanel>
  )
}
