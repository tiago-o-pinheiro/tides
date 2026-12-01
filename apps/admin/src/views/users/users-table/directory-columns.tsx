import { formatCount, formatDay, formatLanguageName } from '../../../core/format'
import type { DataTableColumn } from '../../../ui/data-table'
import { Pill } from '../../../ui/pill'
import type { DirectoryRow, UserSort } from '../directory'
import { buildText, lastCheckInText, lastSeenText } from '../user-row-text'
import { MomentCell } from './moment-cell'

type DirectoryColumn = DataTableColumn<DirectoryRow, UserSort>

export const directoryColumns = (now: Date, showBuild: boolean): DirectoryColumn[] => {
  const columns: DirectoryColumn[] = [
    {
      key: 'account',
      header: 'Account',
      sortKey: 'email',
      isRowHeader: true,
      render: (row) => (
        <span className="users-table__account">
          <span className="users-table__email">{row.email}</span>
          {row.onboardedAt === null && <Pill>Onboarding incomplete</Pill>}
        </span>
      ),
    },
    {
      key: 'joined',
      header: 'Joined',
      sortKey: 'createdAt',
      render: (row) => (
        <MomentCell value={row.createdAt} text={formatDay(row.createdAt, now)} now={now} />
      ),
    },
    {
      key: 'last-check-in',
      header: 'Last check-in',
      sortKey: 'lastCheckIn',
      render: (row) => (
        <MomentCell
          value={row.lastCheckInAt}
          text={lastCheckInText(row.lastCheckInAt, now)}
          now={now}
        />
      ),
    },
    {
      key: 'check-ins-30-days',
      header: '30 days',
      group: 'Check-ins',
      align: 'end',
      sortKey: 'entriesLast30d',
      render: (row) => formatCount(row.entriesLast30d),
    },
    {
      key: 'check-ins-all-time',
      header: 'All time',
      group: 'Check-ins',
      align: 'end',
      sortKey: 'entries',
      render: (row) => formatCount(row.entryCount),
    },
    {
      key: 'last-seen',
      header: 'Last seen',
      sortKey: 'lastActive',
      render: (row) => (
        <MomentCell value={row.lastActiveAt} text={lastSeenText(row.lastActiveAt, now)} now={now} />
      ),
    },
    {
      key: 'language',
      header: 'Language',
      sortKey: 'language',
      render: (row) => formatLanguageName(row.language),
    },
  ]

  if (!showBuild) return columns
  return [...columns, { key: 'build', header: 'Build', sortKey: 'build', render: buildText }]
}
