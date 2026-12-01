import { formatPct } from '../../../../core/format'
import { cellCountText, rampLevel, type GridCell } from '../../cohort-math'

interface CohortCellProps {
  cell: GridCell | undefined
}

export const CohortCell = ({ cell }: CohortCellProps) => {
  if (cell === undefined) {
    return (
      <td className="cohort-grid__cell cohort-grid__cell--open">
        <span className="visually-hidden">Week not finished</span>
      </td>
    )
  }
  if (cell.firm && cell.share !== null) {
    return (
      <td className={`cohort-grid__cell cohort-grid__cell--level-${rampLevel(cell.share)}`}>
        <span className="cohort-grid__share">{formatPct(cell.share)}</span>
        <span className="visually-hidden">, {cellCountText(cell)}</span>
      </td>
    )
  }
  return (
    <td className="cohort-grid__cell cohort-grid__cell--counted">
      <span className="cohort-grid__count">{cellCountText(cell)}</span>
      <span className="cohort-grid__pct">{formatPct(cell.share)}</span>
    </td>
  )
}
