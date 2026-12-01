import { chartTokens } from '../../../theme'
import { tickStyle } from '../../chart-frame'

interface AxisTickProps {
  x?: number
  y?: number
  payload?: { value?: string | number }
  hiddenLabels?: ReadonlySet<string>
}

export const AxisTick = ({ x = 0, y = 0, payload, hiddenLabels }: AxisTickProps) => {
  const isHidden = hiddenLabels?.has(String(payload?.value ?? '')) === true
  return (
    <text x={x} y={y + chartTokens.tickGap} textAnchor="middle" dominantBaseline="hanging" {...tickStyle}>
      <tspan x={x}>{payload?.value}</tspan>
      {isHidden && (
        <tspan x={x} dy={chartTokens.tickFontSize + chartTokens.labelOffset}>
          Hidden
        </tspan>
      )}
    </text>
  )
}
