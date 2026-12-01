import type { Models } from '@tides/models'
import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { CategoryBars } from '../../../ui/category-bars'
import { ChartPanel } from '../../../ui/chart-panel'
import { DefinitionPopover } from '../../../ui/definition-popover'
import { rangeText } from '../../../ui/period-control'
import { SIGN_IN_LABELS, precedenceText } from '../growth-text'

interface SignInPlateProps {
  range: Models.AdminRange
}

export const SignInPlate = ({ range }: SignInPlateProps) => {
  const options = adminQueries.growth(range)
  const query = useQuery(options)
  useReportSync('growth', options.queryKey, query)
  const precedence = query.data?.signInMethods.precedence

  return (
    <ChartPanel
      othersStillUpdate={false}
      title="How they signed in"
      subtitle={
        precedence ? (
          <DefinitionPopover text={precedenceText(precedence)}>One method per account</DefinitionPopover>
        ) : (
          'One method per account'
        )
      }
      query={query}
      kind="lines"
      isEmpty={(growth) => growth.signups.total.value === 0}
      emptyText={`No new accounts in ${rangeText(range)}.`}
    >
      {(growth) => {
        const rows = [...growth.signInMethods.counts]
          .sort((left, right) => right.count - left.count)
          .map((entry) => ({ key: entry.method, label: SIGN_IN_LABELS[entry.method], count: entry.count }))
        return (
          <CategoryBars
            label="New accounts by sign-in method"
            rows={rows}
            total={rows.reduce((sum, row) => sum + row.count, 0)}
          />
        )
      }}
    </ChartPanel>
  )
}
