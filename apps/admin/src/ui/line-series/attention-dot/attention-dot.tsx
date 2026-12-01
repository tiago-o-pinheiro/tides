import { chartTokens, colorTokens } from '../../../theme'

interface AttentionDotProps {
  cx?: number
  cy?: number
  payload?: { __point?: { marked?: boolean } }
}

export const AttentionDot = ({ cx, cy, payload }: AttentionDotProps) => {
  if (cx === undefined || cy === undefined || payload?.__point?.marked !== true) return <g />
  const half = chartTokens.diamond / 2
  return (
    <rect
      x={cx - half}
      y={cy - half}
      width={chartTokens.diamond}
      height={chartTokens.diamond}
      fill={colorTokens['--attention']}
      transform={`rotate(45 ${cx} ${cy})`}
    />
  )
}
