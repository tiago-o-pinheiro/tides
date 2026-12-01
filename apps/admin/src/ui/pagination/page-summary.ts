import { formatCount } from '../../core/format'

export interface PageWindow {
  offset: number
  limit: number
  rowCount: number
  total: number
}

export const pageRangeText = ({ offset, rowCount, total }: PageWindow): string =>
  rowCount === 0
    ? `0 of ${formatCount(total)}`
    : `${formatCount(offset + 1)} to ${formatCount(offset + rowCount)} of ${formatCount(total)}`

export const pagePosition = ({ offset, limit, total }: PageWindow) => {
  const pageCount = Math.max(1, Math.ceil(total / limit))
  const page = Math.min(pageCount - 1, Math.floor(offset / limit))
  return { page, pageCount, hasPrevious: page > 0, hasNext: page < pageCount - 1 }
}
