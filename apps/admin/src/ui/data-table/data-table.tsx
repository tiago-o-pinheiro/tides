import { columnClass } from './column-class'
import { HeaderCell } from './header-cell'
import { headerLayout } from './header-layout'
import { Skeleton } from '../skeleton'
import type { DataTableColumn, DataTableSort } from './data-table.types'
import './data-table.css'

interface DataTableProps<Row, SortKey extends string> {
  caption: string
  columns: ReadonlyArray<DataTableColumn<Row, SortKey>>
  rows: readonly Row[]
  rowKey: (row: Row) => string
  sort?: DataTableSort<SortKey>
  onSort?: (key: SortKey) => void
  skeletonRows?: number
  emptyText?: string
  busy?: boolean
  dense?: boolean
}

export const DataTable = <Row, SortKey extends string>({
  caption,
  columns,
  rows,
  rowKey,
  sort,
  onSort,
  skeletonRows = 0,
  emptyText = '',
  busy = false,
  dense = false,
}: DataTableProps<Row, SortKey>) => {
  const layout = headerLayout(columns)
  const topRowSpan = layout.hasGroups ? 2 : 1
  const activeSort = sort ?? null
  const handleSort = onSort ?? null

  return (
    <div className={`data-table${dense ? ' data-table--dense' : ''}`} role="region" aria-label={caption} tabIndex={0}>
      <table className="data-table__table" aria-busy={busy || undefined}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            {layout.top.map((cell) =>
              cell.kind === 'group' ? (
                <th
                  key={cell.key}
                  scope="colgroup"
                  colSpan={cell.span}
                  className="data-table__header data-table__group"
                >
                  {cell.label}
                </th>
              ) : (
                <HeaderCell
                  key={cell.column.key}
                  column={cell.column}
                  sort={activeSort}
                  onSort={handleSort}
                  rowSpan={topRowSpan}
                />
              ),
            )}
          </tr>
          {layout.hasGroups && (
            <tr>
              {layout.grouped.map((column) => (
                <HeaderCell
                  key={column.key}
                  column={column}
                  sort={activeSort}
                  onSort={handleSort}
                  rowSpan={1}
                />
              ))}
            </tr>
          )}
        </thead>
        <tbody>
          {skeletonRows > 0 &&
            Array.from({ length: skeletonRows }, (_, index) => (
              <tr key={index} aria-hidden className="data-table__row">
                {columns.map((column) => (
                  <td key={column.key} className={columnClass('data-table__cell', column)}>
                    <Skeleton shape={column.isRowHeader ? 'line-long' : 'line'} />
                  </td>
                ))}
              </tr>
            ))}

          {skeletonRows === 0 && rows.length === 0 && emptyText && (
            <tr className="data-table__row">
              <td colSpan={columns.length} className="data-table__empty">
                {emptyText}
              </td>
            </tr>
          )}

          {skeletonRows === 0 &&
            rows.map((row) => (
              <tr key={rowKey(row)} className="data-table__row">
                {columns.map((column) =>
                  column.isRowHeader ? (
                    <th key={column.key} scope="row" className={columnClass('data-table__cell', column)}>
                      {column.render(row)}
                    </th>
                  ) : (
                    <td key={column.key} className={columnClass('data-table__cell', column)}>
                      {column.render(row)}
                    </td>
                  ),
                )}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}
