import type { ReactNode } from 'react'

export type SortDirection = 'asc' | 'desc'

export interface DataTableColumn<Row, SortKey extends string> {
  key: string
  header: string
  group?: string
  sortKey?: SortKey
  align?: 'start' | 'end'
  isRowHeader?: boolean
  className?: string
  render: (row: Row) => ReactNode
}

export interface DataTableSort<SortKey extends string> {
  key: SortKey
  direction: SortDirection
}
