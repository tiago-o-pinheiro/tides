import { Skeleton } from '../../skeleton'
import type { ChartHeight } from '../../chart-frame'

const GHOST_BARS = 12
const GHOST_LINES = 5

interface ChartGhostProps {
  kind: 'chart' | 'lines'
  height: ChartHeight
}

export const ChartGhost = ({ kind, height }: ChartGhostProps) => {
  if (kind === 'lines') {
    return (
      <div className="chart-ghost chart-ghost--lines" aria-hidden>
        {Array.from({ length: GHOST_LINES }, (_, index) => (
          <Skeleton key={index} shape={index % 2 === 0 ? 'line-long' : 'line'} />
        ))}
      </div>
    )
  }

  return (
    <div className={`chart-ghost chart-ghost--chart chart-frame--${height}`} aria-hidden>
      <div className="chart-ghost__bars">
        {Array.from({ length: GHOST_BARS }, (_, index) => (
          <span key={index} className="chart-ghost__bar" />
        ))}
      </div>
    </div>
  )
}
