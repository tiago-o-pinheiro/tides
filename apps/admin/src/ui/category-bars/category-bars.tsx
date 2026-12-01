import type { CSSProperties, ReactNode } from 'react'
import { formatCount, formatPct, sharePct } from '../../core/format'
import { toneClass, type Tone } from '../../tones'
import './category-bars.css'

export interface CategoryBar {
  key: string
  label: ReactNode
  count: number
  tone?: Tone
  tick?: number | null
  note?: ReactNode
}

interface CategoryBarsProps {
  label: string
  rows: readonly CategoryBar[]
  total?: number
  scale?: 'max' | 'total'
  valueText?: (row: CategoryBar) => string
}

const defaultValueText = (total: number | undefined) => (row: CategoryBar) => {
  const share = total === undefined ? null : sharePct(row.count, total)
  return share === null ? formatCount(row.count) : `${formatCount(row.count)} · ${formatPct(share)}`
}

export const CategoryBars = ({ label, rows, total, scale = 'max', valueText }: CategoryBarsProps) => {
  const largest = Math.max(0, ...rows.map((row) => row.count))
  const denominator = scale === 'total' && total !== undefined ? total : largest
  const text = valueText ?? defaultValueText(total)

  return (
    <ul className="category-bars" aria-label={label}>
      {rows.map((row) => {
        const fill = denominator === 0 ? 0 : row.count / denominator
        const tick = row.tick ?? null
        return (
          <li key={row.key} className="category-bars__row">
            <span className="category-bars__label">{row.label}</span>
            <span className="category-bars__track" aria-hidden>
              {fill > 0 && (
                <span
                  className={`category-bars__fill ${toneClass(row.tone ?? 'data-1')}`}
                  style={{ '--fill': fill } as CSSProperties}
                />
              )}
              {tick !== null && (
                <span className="category-bars__tick" style={{ '--fill': tick } as CSSProperties} />
              )}
            </span>
            <span className="category-bars__value">{text(row)}</span>
            {row.note && <span className="category-bars__note">{row.note}</span>}
          </li>
        )
      })}
    </ul>
  )
}
