import type { Tone } from '../../tones'
import { Swatch } from '../swatch'
import './swatch-legend.css'

export interface SwatchLegendItem {
  key: string
  label: string
  tone: Tone
}

interface SwatchLegendProps {
  label: string
  items: readonly SwatchLegendItem[]
}

export const SwatchLegend = ({ label, items }: SwatchLegendProps) => (
  <ul className="swatch-legend" aria-label={label}>
    {items.map((item) => (
      <li key={item.key} className="swatch-legend__item">
        <Swatch tone={item.tone} ring={item.tone === 'neutral'} />
        {item.label}
      </li>
    ))}
  </ul>
)
