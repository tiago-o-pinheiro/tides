import type { OptInRow } from '../../feature-rows'
import './feature-cell.css'

interface FeatureCellProps {
  row: OptInRow
}

export const FeatureCell = ({ row }: FeatureCellProps) => (
  <span className="feature-cell">
    <span className="feature-cell__name">{row.name}</span>
    <span className="feature-cell__note">{row.note}</span>
  </span>
)
