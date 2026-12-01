import { type ReactNode } from 'react'
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { usePressWash } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'

type CapsuleHalfProps = {
  style: StyleProp<ViewStyle>
  accessibilityLabel: string
  accessibilityHint: string
  onPress: () => void
  children: ReactNode
}

export const CapsuleHalf = ({
  style,
  accessibilityLabel,
  accessibilityHint,
  onPress,
  children,
}: CapsuleHalfProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { washStyle, handlePressIn, handlePressOut } = usePressWash()

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }

  return (
    <Pressable
      style={style}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      {children}
    </Pressable>
  )
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    wash: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: colors.material.cardWashPress,
    },
  }),
)
