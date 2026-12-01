import { type ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { type TimeOfDay } from '@tides/astro'
import { AtmosphereBackground } from '../../../../../common/components'
import { useSurfaceFade } from './hooks/use-surface-fade'

type ComposerSurfaceProps = {
  timeOfDay: TimeOfDay
  openProgress: SharedValue<number>
  enters: boolean
  phaseKey: string
  children: ReactNode
}

const styles = StyleSheet.create({
  surface: {
    ...StyleSheet.absoluteFillObject,
  },
  phase: {
    flex: 1,
  },
})

export const ComposerSurface = ({ timeOfDay, openProgress, enters, phaseKey, children }: ComposerSurfaceProps) => {
  const { fadeStyle, entering, phaseExiting } = useSurfaceFade(openProgress)

  return (
    <Animated.View style={[styles.surface, fadeStyle]} {...(enters ? { entering } : {})}>
      <AtmosphereBackground timeOfDay={timeOfDay}>
        <Animated.View key={phaseKey} style={styles.phase} entering={entering} exiting={phaseExiting}>
          {children}
        </Animated.View>
      </AtmosphereBackground>
    </Animated.View>
  )
}
