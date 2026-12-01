import { type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@tides/ui/theme'
import { useTimeOfDayRefresh } from '../../../../core/app/hooks/use-time-of-day-refresh'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'

type OnboardingAtmosphereProps = {
  mode?: OnbMode
  children?: ReactNode
}

export const OnboardingAtmosphere = ({
  mode = 'dark',
  children,
}: OnboardingAtmosphereProps) => {
  const { colors, isLight: isLightTheme } = useTheme()
  const th = useOnbTheme(mode)
  const timeOfDay = useTimeOfDayRefresh()
  const dark = mode === 'dark' && !isLightTheme

  return (
    <View style={[styles.root, { backgroundColor: th.canvas }]}>
      {dark ? (
        <LinearGradient
          colors={[
            colors.atmosphere[timeOfDay].a,
            colors.atmosphere[timeOfDay].b,
            colors.background.base,
          ]}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : (
        <LinearGradient
          colors={[th.canvasGradient, th.canvas]}
          locations={[0, 0.65]}
          style={StyleSheet.absoluteFill}
        />
      )}
      <View style={styles.content}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  content: {
    flex: 1,
  },
})
