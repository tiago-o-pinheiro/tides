import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../../core/queries'
import { useReportSync } from '../../../../core/sync/use-report-sync'
import { useNow } from '../../../../core/use-now'
import { LoadError } from '../../../../ui/load-error'
import { Skeleton } from '../../../../ui/skeleton'
import {
  SKELETON_ROWS,
  directoryQuery,
  emptyDirectoryText,
  type DirectoryState,
} from '../../directory'
import { UserListItem } from './user-list-item'

const RELATIVE_DAY_TICK_MS = 60_000

interface UserListPageProps {
  directory: DirectoryState
  page: number
}

export const UserListPage = ({ directory, page }: UserListPageProps) => {
  const options = adminQueries.users(directoryQuery(directory, page))
  const query = useQuery(options)
  useReportSync('the account list', options.queryKey, query)
  const now = useNow(RELATIVE_DAY_TICK_MS)

  if (query.data !== undefined) {
    if (query.data.rows.length === 0 && page === 0) {
      return <li className="user-list__empty">{emptyDirectoryText(directory)}</li>
    }
    return query.data.rows.map((row) => <UserListItem key={row.id} row={row} now={now} />)
  }

  if (query.isError) {
    return (
      <li className="user-list__error">
        <LoadError what="These accounts didn't load." error={query.error} onRetry={query.refetch} />
      </li>
    )
  }

  return Array.from({ length: SKELETON_ROWS }, (_, index) => (
    <li key={index} className="user-list__item" aria-hidden>
      <Skeleton shape="line-long" />
      <Skeleton shape="line" />
      <Skeleton shape="line-short" />
    </li>
  ))
}
