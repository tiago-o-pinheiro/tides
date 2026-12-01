import type { CSSProperties } from 'react'
import { formatPct } from '../../core/format'
import { toneClass, type Tone } from '../../tones'
import './share-bar.css'

interface ShareBarProps {
  share: number | null
  tone?: Tone
}

export const ShareBar = ({ share, tone = 'data-1' }: ShareBarProps) => (
  <span className="share-bar">
    <span className="share-bar__track" aria-hidden>
      {share !== null && share > 0 && (
        <span className={`share-bar__fill ${toneClass(tone)}`} style={{ '--share': share / 100 } as CSSProperties} />
      )}
    </span>
    <span className="share-bar__value">{share === null ? 'Not known' : formatPct(share)}</span>
  </span>
)
