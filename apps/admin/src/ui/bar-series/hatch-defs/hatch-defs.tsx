import { chartTokens, colorTokens } from '../../../theme'

const HATCH_ID = 'tides-hatch'

export const HATCH_FILL = `url(#${HATCH_ID})`

export const HATCH_DEFS = (
  <defs>
    <pattern
      id={HATCH_ID}
      width={chartTokens.hatchSize}
      height={chartTokens.hatchSize}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <rect
        width={chartTokens.hatchStroke}
        height={chartTokens.hatchSize}
        fill={colorTokens['--hatch-line']}
      />
    </pattern>
  </defs>
)
