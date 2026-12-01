import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import {
  ACTIVATION_LABELS,
  cohortSentence,
  cohortSize,
  conversionText,
  largestDrop,
} from '../growth-text'
import './activation-plate.css'

interface ActivationPlateProps {
  range: Models.AdminRange
}

export const ActivationPlate = ({ range }: ActivationPlateProps) => {
  const options = adminQueries.growth(range)
  const query = useQuery(options)
  useReportSync('growth', options.queryKey, query)
  const activation = query.data?.activation
  const hasCohort = activation !== undefined && cohortSize(activation) > 0

  return (
    <ChartPanel
      othersStillUpdate={false}
      title="From sign-up to habit"
      subtitle={
        activation && hasCohort ? `${cohortSentence(activation, new Date(query.data?.asOf ?? Date.now()))}.` : null
      }
      badge={hasCohort && activation.smallSample ? 'directional' : null}
      query={query}
      kind="lines"
      isEmpty={(growth) => cohortSize(growth.activation) === 0}
      emptyText={
        activation
          ? `No accounts in this period are old enough yet. The path follows people who joined at least ${activation.minAgeDays} days ago.`
          : ''
      }
    >
      {(growth) => {
        const drop = largestDrop(growth.activation.steps)
        const rows = growth.activation.steps.map((step) => {
          const conversion = conversionText(step.conversionPct)
          return {
            key: step.step,
            label: ACTIVATION_LABELS[step.step],
            count: step.count,
            ...(conversion
              ? {
                  note: (
                    <>
                      {conversion}
                      {step.step === drop && <strong className="activation-plate__drop"> Largest drop</strong>}
                    </>
                  ),
                }
              : {}),
          }
        })
        return (
          <div className="activation-plate">
            <CategoryBars
              label="Accounts reaching each step"
              rows={rows}
              valueText={(row) => formatCount(row.count)}
            />
          </div>
        )
      }}
    </ChartPanel>
  )
}
