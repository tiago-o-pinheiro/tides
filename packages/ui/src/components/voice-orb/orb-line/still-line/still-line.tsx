import { useAnimatedProps } from 'react-native-reanimated'
import { TIDE_LINES } from '@tides/styleguide'
import { getAnimatedPath } from '../../lib/animated-svg'
import { type OrbLineShapeProps } from '../orb-line.types'

export const StillLine = ({ index, smoothed, stroke, restInk, peakInk, strokeWidth }: Omit<OrbLineShapeProps, 'cycles'>) => {
  const AnimatedPath = getAnimatedPath()
  const animatedProps = useAnimatedProps(() => ({
    strokeOpacity: restInk + (peakInk - restInk) * smoothed.value,
  }))

  return (
    <AnimatedPath
      animatedProps={animatedProps}
      d={TIDE_LINES[index]?.d ?? ''}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
    />
  )
}
