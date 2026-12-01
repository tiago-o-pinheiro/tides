import { loadFailureReason } from '../../core/http-errors'
import { TextButton } from '../text-button'
import './load-error.css'

interface LoadErrorProps {
  what: string
  error: unknown
  onRetry: () => void
  note?: string
}

export const LoadError = ({ what, error, onRetry, note }: LoadErrorProps) => (
  <div className="load-error">
    <p className="t-body load-error__message">
      {what} {loadFailureReason(error)}
    </p>
    <TextButton onClick={onRetry}>Try again</TextButton>
    {note && <p className="t-meta">{note}</p>}
  </div>
)
