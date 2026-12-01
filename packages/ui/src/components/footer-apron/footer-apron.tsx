import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

type FooterApronProps = {
  color: string
  height: number | SharedValue<number>
}

export const FooterApron = ({ color, height }: FooterApronProps) => (
  <Animated.View
    pointerEvents="none"
    style={[styles.apron, { height, backgroundColor: color }]}
  />
)

const styles = StyleSheet.create({
  apron: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
})
