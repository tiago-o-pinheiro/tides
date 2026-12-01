import { type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { usePressAnimation } from '@tides/ui'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

export type ProviderButtonTone = 'ink' | 'surface'

type ProviderButtonProps = {
  label: string
  tone: ProviderButtonTone
  glyph?: ReactNode
  loading?: boolean
  accessibilityLabel?: string
  onPress: () => void
}

export const ProviderButton = ({
  label,
  tone,
  glyph,
  loading = false,
  accessibilityLabel,
  onPress,
}: ProviderButtonProps) => {
  const { colors } = useTheme()
  const isInk = tone === 'ink'
  const restProgress = useSharedValue(0)
  const { animatedStyle, handlePress, handlePressIn, handlePressOut } = usePressAnimation({
    loading,
    onPress,
    ...(isInk ? {} : { primaryProgress: restProgress }),
  })

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: loading, busy: loading }}
      disabled={loading}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.button,
        isInk ? { backgroundColor: colors.text.primary } : { backgroundColor: colors.surface.button },
        animatedStyle,
      ]}
    >
      <View style={styles.row}>
        {glyph ? <View style={styles.glyph}>{glyph}</View> : null}
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={sizes.signin.fontScaleCeiling}
          style={[
            typography.action,
            { color: isInk ? colors.background.base : colors.text.primary },
          ]}
        >
          {label}
        </Text>
      </View>
    </AnimatedPressable>
  )
}

const styles = StyleSheet.create({
  button: {
    minHeight: sizes.signin.buttonHeight,
    borderRadius: radius.xl,
    paddingHorizontal: spacing[4],
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: sizes.button.rowGap,
  },
  glyph: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
