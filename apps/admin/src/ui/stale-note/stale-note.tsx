import { Icon } from '../icon'
import { TextButton } from '../text-button'
import { staleNoteText } from './stale-note-text'
import './stale-note.css'

interface StaleNoteProps {
  syncedAt: string | null
  now: Date
  onRetry: () => void
}

export const StaleNote = ({ syncedAt, now, onRetry }: StaleNoteProps) => (
  <div className="stale-note">
    <Icon name="clock" />
    <p className="t-meta stale-note__text">{staleNoteText(syncedAt, now)}</p>
    <TextButton onClick={onRetry}>Try again</TextButton>
  </div>
)
