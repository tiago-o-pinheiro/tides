import { type SharedValue } from 'react-native-reanimated'

export type OrbLineMode = 'static' | 'path' | 'blend'

export type OrbLineProps = {
  index: number
  mode: OrbLineMode
  smoothed: SharedValue<number>
  cycles: SharedValue<number>
  stroke: string
  restInk: number
  peakInk: number
  strokeWidth: number
}

export type OrbLineShapeProps = Omit<OrbLineProps, 'mode'>
