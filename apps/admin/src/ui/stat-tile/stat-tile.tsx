import type { ReactNode } from 'react'
import { DefinitionPopover, type DefinitionId } from '../definition-popover'
import { FeatureOffNote } from '../feature-off-note'
import { PILL_LABELS, Pill, type PillKind } from '../pill'
import { Skeleton } from '../skeleton'
import { SuppressedValue } from '../suppressed-value'
import { TextButton } from '../text-button'
import './stat-tile.css'

export type StatState = 'ready' | 'loading' | 'error' | 'hidden' | 'off'

export interface StatTileProps {
  label: string
  value?: ReactNode
  prefix?: string
  suffix?: string
  sub?: ReactNode
  state?: StatState
  smallSample?: boolean
  badge?: PillKind
  muted?: boolean
  definitionId?: DefinitionId
  definitionText?: string
  flagKey?: string
  onRetry?: () => void
  variant?: 'canvas' | 'plate'
}

export const StatTile = ({
  label,
  value,
  prefix,
  suffix,
  sub,
  state = 'ready',
  smallSample = false,
  badge,
  muted = false,
  definitionId,
  definitionText,
  flagKey = '',
  onRetry,
  variant = 'canvas',
}: StatTileProps) => {
  const valueClass = variant === 'canvas' ? 't-stat-value' : 't-plate-stat'
  const unitClass = variant === 'canvas' ? 't-stat-unit' : 't-plate-unit'
  const term = (() => {
    if (definitionId) return <DefinitionPopover id={definitionId}>{label}</DefinitionPopover>
    if (definitionText) return <DefinitionPopover text={definitionText}>{label}</DefinitionPopover>
    return label
  })()

  return (
    <div className={`stat-tile stat-tile--${variant}`} aria-busy={state === 'loading' || undefined}>
      <div className="stat-tile__label">
        <span className="t-stat-label">{term}</span>
        {badge && state === 'ready' && <Pill>{PILL_LABELS[badge]}</Pill>}
        {smallSample && state === 'ready' && <Pill>{PILL_LABELS.directional}</Pill>}
      </div>

      {state === 'ready' && (
        <>
          <p className={`stat-tile__value${muted ? ' stat-tile__value--muted' : ''}`}>
            {prefix && <span className={unitClass}>{prefix}</span>}
            <span className={valueClass}>{value}</span>
            {suffix && <span className={unitClass}>{suffix}</span>}
          </p>
          {sub && <p className="t-meta stat-tile__sub">{sub}</p>}
        </>
      )}

      {state === 'loading' && (
        <>
          <Skeleton shape={variant === 'canvas' ? 'stat-value' : 'plate-stat-value'} />
          <Skeleton shape="stat-sub" />
        </>
      )}

      {state === 'error' && (
        <div className="stat-tile__error">
          <p className="stat-tile__error-text">Couldn't load</p>
          {onRetry && <TextButton onClick={onRetry}>Try again</TextButton>}
        </div>
      )}

      {state === 'hidden' && <SuppressedValue variant="stat" />}

      {state === 'off' && <FeatureOffNote flagKey={flagKey} variant="stat" />}
    </div>
  )
}
