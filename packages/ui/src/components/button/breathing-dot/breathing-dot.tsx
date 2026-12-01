import Animated from 'react-native-reanimated'
import { useBreathingDot } from '../hooks/use-breathing-dot'
import { styles } from '../styles'

type BreathingDotProps = {
  color: string
}

export const BreathingDot = ({ color }: BreathingDotProps) => {
  const dotStyle = useBreathingDot()
  return <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle]} />
}
