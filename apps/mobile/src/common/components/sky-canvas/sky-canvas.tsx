import { StyleSheet, View } from 'react-native'
import { type SharedValue } from 'react-native-reanimated'
import type { TimeOfDay } from '@tides/astro'
import { StarField } from './components/star-field'
import { HorizonGlow } from './components/horizon-glow'

type SkyCanvasProps = {
  scrollY: SharedValue<number>
  timeOfDay: TimeOfDay
  reduceMotion: boolean
  showStars?: boolean
}

export const SkyCanvas = ({
  scrollY,
  timeOfDay,
  reduceMotion,
  showStars = true,
}: SkyCanvasProps) => (
  <View
    pointerEvents="none"
    style={StyleSheet.absoluteFill}
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
  >
    {showStars ? <StarField scrollY={scrollY} reduceMotion={reduceMotion} /> : null}
    <HorizonGlow timeOfDay={timeOfDay} />
  </View>
)
