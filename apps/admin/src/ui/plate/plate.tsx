import { useId, type ReactNode } from 'react'
import { PILL_LABELS, Pill, type PillKind } from '../pill'
import './plate.css'

export type PlateSpan = 'wide' | 'narrow' | 'half' | 'full'

interface PlateProps {
  children: ReactNode
  span?: PlateSpan
  title?: string
  subtitle?: ReactNode
  badge?: PillKind | readonly PillKind[] | null
  actions?: ReactNode
  busy?: boolean
}

export const Plate = ({
  children,
  span = 'full',
  title,
  subtitle,
  badge = null,
  actions,
  busy = false,
}: PlateProps) => {
  const titleId = useId()
  const badges: readonly PillKind[] = badge === null ? [] : typeof badge === 'string' ? [badge] : badge
  const hasHeader = Boolean(title || subtitle || actions || badges.length > 0)

  return (
    <section
      className={`plate plate--${span}`}
      aria-labelledby={title ? titleId : undefined}
      aria-busy={busy || undefined}
    >
      {hasHeader && (
        <header className="plate__header">
          <div className="plate__heading">
            {title && (
              <h2 id={titleId} className="t-panel-title">
                {title}
              </h2>
            )}
            {badges.map((kind) => (
              <Pill key={kind}>{PILL_LABELS[kind]}</Pill>
            ))}
          </div>
          {actions && <div className="plate__actions">{actions}</div>}
          {subtitle && <p className="t-panel-subtitle plate__subtitle">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  )
}
