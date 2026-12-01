import { Pill } from '../../../../../ui/pill'
import type { DirectoryRow } from '../../../directory'
import { checkedInLine, joinedLine, recentCheckInsLine } from '../../../user-row-text'

interface UserListItemProps {
  row: DirectoryRow
  now: Date
}

export const UserListItem = ({ row, now }: UserListItemProps) => (
  <li className="user-list__item">
    <p className="user-list__account">
      <span className="user-list__email">{row.email}</span>
      {row.onboardedAt === null && <Pill>Onboarding incomplete</Pill>}
    </p>
    <p className="t-meta user-list__facts">
      <span>{checkedInLine(row.lastCheckInAt, now)}</span>
      <span>{recentCheckInsLine(row.entriesLast30d)}</span>
      <span>{joinedLine(row.createdAt, now)}</span>
    </p>
  </li>
)
