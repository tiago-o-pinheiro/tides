import { BlendLine } from './blend-line'
import { type OrbLineProps } from './orb-line.types'
import { PathLine } from './path-line'
import { StillLine } from './still-line'

export const OrbLine = ({ mode, ...line }: OrbLineProps) => {
  if (mode === 'path') return <PathLine {...line} />
  if (mode === 'blend') return <BlendLine {...line} />
  return <StillLine {...line} />
}
