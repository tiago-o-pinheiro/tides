import { SPARKLINE_VIEW_HEIGHT, SPARKLINE_VIEW_WIDTH, sparklinePath } from './sparkline-path'
import './sparkline.css'

interface SparklineProps {
  label: string
  values: readonly number[]
}

export const Sparkline = ({ label, values }: SparklineProps) => (
  <svg
    className="sparkline"
    viewBox={`0 0 ${SPARKLINE_VIEW_WIDTH} ${SPARKLINE_VIEW_HEIGHT}`}
    preserveAspectRatio="none"
    role="img"
    aria-label={label}
  >
    <path d={sparklinePath(values)} />
  </svg>
)
