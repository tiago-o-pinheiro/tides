import type { Tone } from '../../tones'
import { Swatch } from '../swatch'
import './legend-chips.css'

export interface LegendChip {
  key: string
  label: string
  tone: Tone
  total: string
}

interface LegendChipsProps {
  label: string
  chips: readonly LegendChip[]
  hiddenKeys: readonly string[]
  onToggle: (key: string) => void
}

export const LegendChips = ({ label, chips, hiddenKeys, onToggle }: LegendChipsProps) => (
  <div role="group" aria-label={label} className="legend-chips">
    {chips.map((chip) => (
      <button
        key={chip.key}
        type="button"
        className="legend-chips__chip"
        aria-pressed={!hiddenKeys.includes(chip.key)}
        onClick={() => onToggle(chip.key)}
      >
        <Swatch tone={chip.tone} />
        <span>{chip.label}</span>
        <span className="legend-chips__total">{chip.total}</span>
      </button>
    ))}
  </div>
)
