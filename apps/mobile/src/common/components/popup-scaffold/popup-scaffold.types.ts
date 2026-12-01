import { type SharedValue } from 'react-native-reanimated'

export type ReadingLine = {
  text: string
  top: number
  height: number
}

export type ReadingFadeGeometry = {
  scrollY: SharedValue<number>
  viewport: SharedValue<number>
  content: SharedValue<number>
  gate: SharedValue<number>
  bodyOffsetY: SharedValue<number>
}

export type ReadingFadeBand = {
  bandLinesTop: number
  bandLinesBottom: number
}

export type BodyRegister = 'oracle' | 'essay' | 'ink'
