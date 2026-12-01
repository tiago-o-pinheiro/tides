import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { isFlagOff } from '../../../core/flag-state'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { ChartPanel } from '../../../ui/chart-panel'
import { FeatureOffNote } from '../../../ui/feature-off-note'
import { rangeText } from '../../../ui/period-control'
import { PlateStat } from '../../../ui/plate-stat'

interface QuestionSetsPlateProps {
  range: Models.AdminRange
}

const QUESTIONS_FLAG = 'QUESTIONS_ENABLED'
const OUTCOME_LABELS: Readonly<Record<string, string>> = { kept: 'Kept' }

export const QuestionSetsPlate = ({ range }: QuestionSetsPlateProps) => {
  const options = adminQueries.engagement(range)
  const query = useQuery(options)
  const flags = useQuery(adminQueries.flags)
  useReportSync('engagement', options.queryKey, query)
  useReportSync('the flags', adminQueries.flags.queryKey, flags)

  return (
    <ChartPanel span="half" title="Question sets" subtitle={`In ${rangeText(range)}.`} query={query} kind="lines">
      {(engagement) => {
        if (isFlagOff(flags.data, QUESTIONS_FLAG)) return <FeatureOffNote flagKey={QUESTIONS_FLAG} />
        return (
          <div className="plate-stats">
            {engagement.questionSets.map((outcome) => (
              <PlateStat
                key={outcome.key}
                label={OUTCOME_LABELS[outcome.key] ?? outcome.key}
                {...(outcome.value.suppressed
                  ? { state: 'hidden' as const }
                  : {
                      value: formatCount(outcome.value.count),
                      muted: outcome.value.count === 0,
                      sub: outcome.value.count === 0 ? `None in ${rangeText(range)}` : null,
                    })}
              />
            ))}
          </div>
        )
      }}
    </ChartPanel>
  )
}
