import { env } from '../../core/env'
import { featureOffLine } from '../../core/environment'
import { TextButton } from '../text-button'
import './feature-off-note.css'

interface FeatureOffNoteProps {
  flagKey: string
  variant?: 'stat' | 'panel'
}

export const FeatureOffNote = ({ flagKey, variant = 'panel' }: FeatureOffNoteProps) => {
  const offLine = featureOffLine(env.environment)

  return (
    <div className={`feature-off feature-off--${variant}`}>
      {variant === 'stat' ? (
        <p className="feature-off__title">{offLine}</p>
      ) : (
        <p className="t-body">
          {offLine}. Nothing is collected while {flagKey} is off.
        </p>
      )}
      <TextButton view="flags">See the flag</TextButton>
    </div>
  )
}
