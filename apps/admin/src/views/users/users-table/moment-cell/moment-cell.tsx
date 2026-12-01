import { formatClock } from '../../../../core/format'

interface MomentCellProps {
  value: string | null
  text: string
  now: Date
}

export const MomentCell = ({ value, text, now }: MomentCellProps) =>
  value === null ? (
    <span className="users-table__none">{text}</span>
  ) : (
    <time dateTime={value} title={formatClock(value, now)}>
      {text}
    </time>
  )
