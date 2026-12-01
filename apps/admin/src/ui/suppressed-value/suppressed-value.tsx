import { formatCount } from '../../core/format'
import { SUPPRESSED_COPY, type SuppressedVariant } from './suppression'
import './suppressed-value.css'

interface SuppressedValueProps {
  variant: SuppressedVariant
  total?: number | null
}

export const SuppressedValue = ({ variant, total = null }: SuppressedValueProps) => {
  const { text, note } = SUPPRESSED_COPY[variant]

  if (variant === 'stat') {
    return (
      <div className="suppressed suppressed--stat">
        <span className="suppressed__chip">{text}</span>
        {note && <p className="t-meta">{note}</p>}
      </div>
    )
  }

  if (variant === 'bar') {
    return (
      <div className="suppressed suppressed--bar" role="img" aria-label={SUPPRESSED_COPY.row.text}>
        <span className="suppressed__column" />
        <span className="t-meta">{text}</span>
      </div>
    )
  }

  if (variant === 'row') {
    return (
      <div className="suppressed suppressed--row">
        <span className="t-cell">{text}</span>
      </div>
    )
  }

  return (
    <div className="suppressed suppressed--split">
      <span className="suppressed__bar" aria-hidden />
      <p className="t-meta">
        {text} {note}
      </p>
      {total !== null && <p className="t-meta">{formatCount(total)} in total</p>}
    </div>
  )
}
