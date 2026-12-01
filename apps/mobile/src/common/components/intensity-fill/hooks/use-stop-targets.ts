import { useCallback, useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'
import { WAVE_W, xAt } from './use-wave-morph'

export type StopTarget = {
  left: number
  width: number
}

const drawingScaleOf = (waveWidth: number): number => Math.min(waveWidth / WAVE_W, 1)

export const tickCentersFor = (waveWidth: number, stops: number): readonly number[] => {
  if (waveWidth <= 0 || stops <= 0) return []
  const scale = drawingScaleOf(waveWidth)
  const contentLeft = (waveWidth - WAVE_W * scale) / 2
  return Array.from({ length: stops }, (_, index) => contentLeft + xAt(index, stops) * scale)
}

export const tickSpacingFor = (waveWidth: number, stops: number): number =>
  stops > 1 ? ((WAVE_W - 48) / (stops - 1)) * drawingScaleOf(waveWidth) : 0

export const stopTargetsFor = (waveWidth: number, stops: number): readonly StopTarget[] => {
  const centers = tickCentersFor(waveWidth, stops)
  return centers.map((center, index) => {
    const left = index === 0 ? 0 : ((centers[index - 1] as number) + center) / 2
    const right = index === stops - 1 ? waveWidth : (center + (centers[index + 1] as number)) / 2
    return { left, width: right - left }
  })
}

export const wordBoxesFor = (waveWidth: number, stops: number): readonly StopTarget[] => {
  const spacing = tickSpacingFor(waveWidth, stops)
  return tickCentersFor(waveWidth, stops).map((center) => ({
    left: center - spacing,
    width: 2 * spacing,
  }))
}

export const useStopTargets = (stops: number) => {
  const [waveWidth, setWaveWidth] = useState(0)

  const onWaveLayout = useCallback((event: LayoutChangeEvent) => {
    setWaveWidth(event.nativeEvent.layout.width)
  }, [])

  return {
    stopTargets: stopTargetsFor(waveWidth, stops),
    wordBoxes: wordBoxesFor(waveWidth, stops),
    onWaveLayout,
  } as const
}
