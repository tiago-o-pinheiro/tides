import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { isSmallSample } from '../../../core/sample'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import type { ExplorationChoice } from '../mood-sky-choices'
import { moodMix, moodMixValue } from '../mood-sky-text'

interface MoodMixPlateProps {
  choice: ExplorationChoice
}

export const MoodMixPlate = ({ choice }: MoodMixPlateProps) => {
  const options = adminQueries.exploration(choice)
  const query = useQuery(options)
  useReportSync('mood and sky', options.queryKey, query)
  const people = query.data?.current.distinctUsers ?? 0
  const share = choice.basis === 'people' ? 'Share of people, by their latest check-in.' : 'Share of every check-in.'

  return (
    <ChartPanel
      othersStillUpdate={false}
      span="narrow"
      title="Mood mix"
      badge={people > 0 && isSmallSample(people) ? 'directional' : null}
      subtitle={`${share} The thin mark is the ${choice.days} days before.`}
      query={query}
      kind="lines"
      isEmpty={(exploration) => exploration.current.observations === 0}
      emptyText="No check-ins in this period."
    >
      {(exploration) => {
        const { rows, denominator } = moodMix(exploration.current, exploration.previous)
        const byKey = new Map(rows.map((row) => [row.key, row]))
        return (
          <CategoryBars
            label="Mood mix, with the previous period marked"
            rows={rows}
            total={denominator}
            scale="total"
            valueText={(row) => {
              const mood = byKey.get(row.key)
              return mood ? moodMixValue(mood) : ''
            }}
          />
        )
      }}
    </ChartPanel>
  )
}
