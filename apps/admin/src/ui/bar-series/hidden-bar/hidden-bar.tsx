import { HATCH_FILL } from '../hatch-defs'

const LABELLED_SHARE = 0.8

interface HiddenBarProps {
  x?: number
  y?: number
  width?: number
  height?: number
  payload?: { hidden?: boolean }
  labelled?: boolean
}

export const HiddenBar = ({ x = 0, y = 0, width = 0, height = 0, payload, labelled = false }: HiddenBarProps) => {
  if (payload?.hidden !== true) return null
  const columnHeight = labelled ? height * LABELLED_SHARE : height
  return <rect x={x} y={y + height - columnHeight} width={width} height={columnHeight} fill={HATCH_FILL} />
}
