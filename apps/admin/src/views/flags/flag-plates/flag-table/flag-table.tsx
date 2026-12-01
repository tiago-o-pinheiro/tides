import type { Models } from '@tides/models'
import { DataTable, type DataTableColumn } from '../../../../ui/data-table'
import { sourceText } from '../../flag-text'
import { RunningWith } from './running-with'
import { SettingCell } from './setting-cell'
import './flag-table.css'

const COLUMNS: ReadonlyArray<DataTableColumn<Models.AdminFlag, never>> = [
  { key: 'setting', header: 'Setting', isRowHeader: true, render: (flag) => <SettingCell flag={flag} /> },
  {
    key: 'running-with',
    header: 'Running with',
    className: 'flag-table__value',
    render: (flag) => <RunningWith effective={flag.effective} />,
  },
  { key: 'source', header: 'Comes from', className: 'flag-table__source', render: sourceText },
]

interface FlagTableProps {
  caption: string
  flags: readonly Models.AdminFlag[]
}

export const FlagTable = ({ caption, flags }: FlagTableProps) => (
  <DataTable caption={caption} columns={COLUMNS} rows={flags} rowKey={(flag) => flag.key} />
)
