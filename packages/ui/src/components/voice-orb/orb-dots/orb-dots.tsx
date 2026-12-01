import { Circle } from 'react-native-svg'
import { TIDE_LINE_DOTS } from '@tides/styleguide'
import { getAnimatedGroup } from '../lib/animated-svg'
import { useOrbDotsOpacity } from '../hooks/use-orb-dots-opacity'
import { type VoiceOrbPhase } from '../hooks/use-voice-orb-frame'

type OrbDotsProps = {
  phase: VoiceOrbPhase
  reduceMotion: boolean
  radius: number
  fill: string
}

export const OrbDots = ({ phase, reduceMotion, radius, fill }: OrbDotsProps) => {
  const AnimatedG = getAnimatedGroup()
  const animatedProps = useOrbDotsOpacity(phase, reduceMotion)

  return (
    <AnimatedG animatedProps={animatedProps}>
      {TIDE_LINE_DOTS.map((dot) => (
        <Circle key={`${dot.x}:${dot.y}`} cx={dot.x} cy={dot.y} r={radius} fill={fill} />
      ))}
    </AnimatedG>
  )
}
