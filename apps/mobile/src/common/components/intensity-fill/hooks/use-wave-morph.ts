import { useEffect, useMemo } from 'react'
import {
  useAnimatedProps,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'

export const WAVE_W = 320
export const WAVE_H = 110
export const WAVE_BASE_Y = 78
const WAVELENGTH = 120
const ENVELOPE_SIGMA = 110
const SAMPLE_STEP = 8

export const xAt = (index: number, stops: number) =>
  24 + (index / (stops - 1)) * (WAVE_W - 48)

type Options = {
  value: number
  stops: number
}

export const useWaveMorph = ({ value, stops }: Options) => {
  const prevValue = useSharedValue(value)
  const currValue = useSharedValue(value)
  const progress = useSharedValue(1)

  useEffect(() => {
    prevValue.value = currValue.value
    currValue.value = value
    progress.value = 0
    progress.value = withTiming(1, {
      duration: duration.gentle,
      easing: easing.gentle,
    })
  }, [value, prevValue, currValue, progress])

  const sampleXs = useMemo(() => {
    const xs: number[] = []
    for (let x = 0; x <= WAVE_W; x += SAMPLE_STEP) xs.push(x)
    return xs
  }, [])

  const pathProps = useAnimatedProps(() => {
    'worklet'
    const vFrom = prevValue.value
    const vTo = currValue.value
    const t = progress.value
    const cxFrom = 24 + (vFrom / (stops - 1)) * (WAVE_W - 48)
    const cxTo = 24 + (vTo / (stops - 1)) * (WAVE_W - 48)
    const ampFrom = 14 + vFrom * 4
    const ampTo = 14 + vTo * 4
    let d = ''
    for (let i = 0; i < sampleXs.length; i++) {
      const x = sampleXs[i] as number
      const phaseFrom = ((x - cxFrom) / WAVELENGTH) * Math.PI * 2
      const envFrom = Math.exp(-Math.pow((x - cxFrom) / ENVELOPE_SIGMA, 2))
      const yFrom = WAVE_BASE_Y - Math.cos(phaseFrom) * ampFrom * envFrom
      const phaseTo = ((x - cxTo) / WAVELENGTH) * Math.PI * 2
      const envTo = Math.exp(-Math.pow((x - cxTo) / ENVELOPE_SIGMA, 2))
      const yTo = WAVE_BASE_Y - Math.cos(phaseTo) * ampTo * envTo
      const y = yFrom + (yTo - yFrom) * t
      d += i === 0 ? `M ${x},${y.toFixed(1)}` : ` L ${x},${y.toFixed(1)}`
    }
    return { d }
  })

  const crestProps = useAnimatedProps(() => {
    'worklet'
    const vFrom = prevValue.value
    const vTo = currValue.value
    const t = progress.value
    const cxFrom = 24 + (vFrom / (stops - 1)) * (WAVE_W - 48)
    const cxTo = 24 + (vTo / (stops - 1)) * (WAVE_W - 48)
    const cyFrom = WAVE_BASE_Y - (14 + vFrom * 4)
    const cyTo = WAVE_BASE_Y - (14 + vTo * 4)
    return {
      cx: cxFrom + (cxTo - cxFrom) * t,
      cy: cyFrom + (cyTo - cyFrom) * t,
    }
  })

  return { pathProps, crestProps } as const
}
