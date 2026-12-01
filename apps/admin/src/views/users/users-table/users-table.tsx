import type { Dispatch } from 'react'
import { useQuery } from '@tides/react-kit'
import { adminQueries } from '../../../core/queries'
import { syncTimeOf } from '../../../core/sync/sync-time'
import { useReportSync } from '../../../core/sync/use-report-sync'
import { useLastDefined } from '../../../core/use-last-defined'
import { useNow } from '../../../core/use-now'
import { DataTable } from '../../../ui/data-table'
import { LoadError } from '../../../ui/load-error'
import { Pagination } from '../../../ui/pagination'
import { Plate } from '../../../ui/plate'
import { StaleNote } from '../../../ui/stale-note'
import {
  SKELETON_ROWS,
  directoryQuery,
  emptyDirectoryText,
  type DirectoryAction,
  type DirectoryRow,
  type DirectoryState,
} from '../directory'
import { rowsReportBuild } from '../user-row-text'
import { directoryColumns } from './directory-columns'
import './users-table.css'

const RELATIVE_DAY_TICK_MS = 60_000
const NO_ROWS: readonly DirectoryRow[] = []

interface UsersTableProps {
  directory: DirectoryState
  dispatch: Dispatch<DirectoryAction>
}

export const UsersTable = ({ directory, dispatch }: UsersTableProps) => {
  const options = adminQueries.users(directoryQuery(directory, directory.page))
  const query = useQuery(options)
  useReportSync('the account list', options.queryKey, query)
  const previous = useLastDefined(query.data)
  const now = useNow(RELATIVE_DAY_TICK_MS)

  const shown = query.data ?? (query.isLoading ? previous : undefined)
  const rows: readonly DirectoryRow[] = shown?.rows ?? NO_ROWS
  const isFirstLoad = shown === undefined && query.isLoading

  if (shown === undefined && query.isError) {
    return (
      <Plate>
        <LoadError what="The account list didn't load." error={query.error} onRetry={query.refetch} />
      </Plate>
    )
  }

  return (
    <Plate busy={query.isLoading}>
      {query.isError && (
        <StaleNote syncedAt={syncTimeOf(shown)} now={now} onRetry={query.refetch} />
      )}
      <DataTable
        caption="Accounts"
        columns={directoryColumns(now, rowsReportBuild(rows))}
        rows={rows}
        rowKey={(row) => row.id}
        sort={{ key: directory.sort, direction: directory.direction }}
        onSort={(sort) => dispatch({ type: 'sort-toggled', sort })}
        skeletonRows={isFirstLoad ? SKELETON_ROWS : 0}
        emptyText={emptyDirectoryText(directory)}
        busy={query.isLoading}
      />
      {shown !== undefined && shown.total > 0 && (
        <Pagination
          pageWindow={{
            offset: shown.offset,
            limit: shown.limit,
            rowCount: shown.rows.length,
            total: shown.total,
          }}
          disabled={query.isLoading}
          onPage={(page) => dispatch({ type: 'paged', page })}
        />
      )}
    </Plate>
  )
}
