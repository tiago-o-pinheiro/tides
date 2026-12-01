import { toneClass, type Tone } from '../../tones'
import './swatch.css'

interface SwatchProps {
  tone: Tone
  ring?: boolean
}

export const Swatch = ({ tone, ring = false }: SwatchProps) => (
  <span className={`swatch ${toneClass(tone)}${ring ? ' swatch--ring' : ''}`} aria-hidden />
)
