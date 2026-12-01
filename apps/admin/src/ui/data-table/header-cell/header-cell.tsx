import { Icon } from '../../icon'
import { columnClass } from '../column-class'
import type { DataTableColumn, DataTableSort } from '../data-table.types'

interface HeaderCellProps<Row, SortKey extends string> {
  column: DataTableColumn<Row, SortKey>
  sort: DataTableSort<SortKey> | null
  onSort: ((key: SortKey) => void) | null
  rowSpan: number
}

const ariaSortFor = (isSorted: boolean, direction: DataTableSort<string>['direction'] | null) => {
  if (!isSorted) return 'none'
  return direction === 'asc' ? 'ascending' : 'descending'
}

export const HeaderCell = <Row, SortKey extends string>({
  column,
  sort,
  onSort,
  rowSpan,
}: HeaderCellProps<Row, SortKey>) => {
  const { sortKey } = column
  const headerClass = columnClass('data-table__header', column)

  if (sortKey === undefined || onSort === null) {
    return (
      <th scope="col" rowSpan={rowSpan} className={headerClass}>
        {column.header}
      </th>
    )
  }

  const isSorted = sort?.key === sortKey
  return (
    <th
      scope="col"
      rowSpan={rowSpan}
      aria-sort={ariaSortFor(isSorted, sort?.direction ?? null)}
      className={headerClass}
    >
      <button
        type="button"
        className="data-table__sort"
        data-sorted={isSorted}
        onClick={() => onSort(sortKey)}
      >
        {column.header}
        {isSorted && (
          <Icon name={sort?.direction === 'asc' ? 'chevron-up' : 'chevron-down'} size="small" />
        )}
      </button>
    </th>
  )
}
