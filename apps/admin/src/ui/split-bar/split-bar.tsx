import type { CSSProperties } from 'react'
import type { Models } from '@tides/models'
import { formatCount, formatPct, sharePct } from '../../core/format'
import { toneClass, type Tone } from '../../tones'
import { SuppressedValue, readSplit } from '../suppressed-value'
import { Swatch } from '../swatch'
import './split-bar.css'

export interface SplitBarPart {
  key: string
  label: string
  value: Models.AdminSuppressibleCount | number
  tone: Tone
}

interface SplitBarProps {
  label: string
  parts: readonly SplitBarPart[]
  hiddenTotal?: number | null
}

const asSuppressible = (value: SplitBarPart['value']): Models.AdminSuppressibleCount =>
  typeof value === 'number' ? { suppressed: false, count: value } : value

export const SplitBar = ({ label, parts, hiddenTotal = null }: SplitBarProps) => {
  const reading = readSplit(parts.map((part) => ({ key: part.key, value: asSuppressible(part.value) })))
  if (!reading.visible) return <SuppressedValue variant="split" total={hiddenTotal} />

  const countOf = (key: string): number => reading.parts.find((part) => part.key === key)?.count ?? 0
  const description = parts
    .map((part) => `${part.label} ${formatCount(countOf(part.key))}`)
    .join(', ')

  return (
    <div className="split-bar">
      <div className="split-bar__bar" role="img" aria-label={`${label}: ${description}`}>
        {parts
          .filter((part) => countOf(part.key) > 0)
          .map((part) => (
            <span
              key={part.key}
              className={`split-bar__part ${toneClass(part.tone)}${part.tone === 'neutral' ? ' split-bar__part--ring' : ''}`}
              style={{ '--part': countOf(part.key) } as CSSProperties}
            />
          ))}
      </div>
      <ul className="split-bar__legend">
        {parts.map((part) => (
          <li key={part.key} className="split-bar__item">
            <Swatch tone={part.tone} ring={part.tone === 'neutral'} />
            <span className="split-bar__name">{part.label}</span>
            <span className="split-bar__count">
              {formatCount(countOf(part.key))}
              {reading.total > 0 && ` · ${formatPct(sharePct(countOf(part.key), reading.total))}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
