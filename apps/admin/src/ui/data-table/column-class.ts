import type { DataTableColumn } from './data-table.types'

export const columnClass = <Row, SortKey extends string>(
  base: string,
  { align, className }: DataTableColumn<Row, SortKey>,
): string =>
  [base, align === 'end' ? 'data-table__cell--end' : null, className ?? null]
    .filter((name): name is string => name !== null)
    .join(' ')
