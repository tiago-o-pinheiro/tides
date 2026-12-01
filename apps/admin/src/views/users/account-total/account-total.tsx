import { useQuery } from '@tides/react-kit'
import { formatCount } from '../../../core/format'
import { adminQueries } from '../../../core/queries'
import { useReportSync } from '../../../core/sync/use-report-sync'
import './account-total.css'

const PRIVACY_LINE = 'Reflections and moods are never shown here.'

const totalLine = (total: number): string =>
  `${formatCount(total)} ${total === 1 ? 'account' : 'accounts'}.`

export const AccountTotal = () => {
  const query = useQuery(adminQueries.accountTotal)
  useReportSync('the account total', adminQueries.accountTotal.queryKey, query)
  const total = query.data?.total

  return (
    <p className="account-total">
      {total !== undefined && <span className="account-total__count">{totalLine(total)} </span>}
      {PRIVACY_LINE}
    </p>
  )
}
