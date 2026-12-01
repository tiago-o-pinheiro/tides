import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { radius, sizes, spacing, typography, type ThemeScheme } from '@tides/styleguide'
import { buttonShell } from '@tides/ui/components/button/shell'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useSelectedPillPress, type SelectedPillFill } from './hooks/use-selected-pill-press'

export type LocationSelectedPillProps = {
  city: string
  country: string
  onPress: () => void
  acknowledging?: boolean
  mode?: OnbMode
}

const fillDarkFor = byScheme((colors): SelectedPillFill => ({
  rest: colors.material.hazeWashWhisper,
  pressed: colors.material.quietWashPress,
}))

const fillLightModeFor = byScheme((colors): SelectedPillFill => ({
  rest: colors.material.hairline,
  pressed: colors.material.hairlineStrong,
}))

const fillLightThemeFor = byScheme((colors): SelectedPillFill => ({
  rest: colors.transparent,
  pressed: colors.material.hairline,
}))

const fillFor = (mode: OnbMode, isLightTheme: boolean, scheme: ThemeScheme) => {
  if (isLightTheme) return fillLightThemeFor(scheme)
  if (mode === 'dark') return fillDarkFor(scheme)
  return fillLightModeFor(scheme)
}

const selectedDotFor = byScheme((colors) => ({ backgroundColor: colors.sage.ink }))

export const LocationSelectedPill = ({
  city,
  country,
  onPress,
  acknowledging = false,
  mode = 'dark',
}: LocationSelectedPillProps) => {
  const { isLight: isLightTheme, scheme } = useTheme()
  const th = useOnbTheme(mode)
  const { containerStyle, fillStyle, handlePressIn, handlePressOut } = useSelectedPillPress(
    fillFor(mode, isLightTheme, scheme),
    acknowledging,
  )

  const handlePress = () => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
    onPress()
  }

  const a11yLabel = country ? `${city}, ${country}` : city

  return (
    <Animated.View style={containerStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={a11yLabel}
        accessibilityState={{ selected: true }}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
      >
        <Animated.View style={[styles.pill, isLightTheme && styles.pillFlush, fillStyle]}>
          <View style={styles.row}>
            <View style={styles.lead}>
              {isLightTheme ? <View style={[styles.selectedDot, selectedDotFor(scheme)]} /> : null}
              <Text
                style={[typography.action, styles.city, { color: th.ink }]}
                numberOfLines={1}
              >
                {city}
              </Text>
            </View>
            {country ? (
              <Text
                style={[
                  typography.label,
                  styles.country,
                  { color: th.inkTertiary },
                ]}
                numberOfLines={1}
              >
                {country}
              </Text>
            ) : null}
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  pill: {
    ...buttonShell,
    alignItems: 'stretch',
  },
  pillFlush: {
    paddingHorizontal: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lead: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  selectedDot: {
    width: sizes.settings.choiceDot.on,
    height: sizes.settings.choiceDot.on,
    borderRadius: radius.full,
    marginRight: spacing[3],
  },
  city: {
    flexShrink: 1,
  },
  country: {
    textAlign: 'right',
    marginLeft: spacing[3],
    flexShrink: 0,
  },
})
