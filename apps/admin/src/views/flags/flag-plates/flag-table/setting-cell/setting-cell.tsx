import type { Models } from '@tides/models'
import './setting-cell.css'

interface SettingCellProps {
  flag: Models.AdminFlag
}

export const SettingCell = ({ flag }: SettingCellProps) => (
  <span className="setting-cell">
    <span className="setting-cell__env">{flag.env}</span>
    <span className="setting-cell__meaning">{flag.meaning}</span>
    {flag.lockedReason !== null && <span className="setting-cell__note">{flag.lockedReason}</span>}
  </span>
)
