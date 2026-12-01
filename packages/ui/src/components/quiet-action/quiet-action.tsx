import { useCallback, type ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import {
  HELD_PLACE_FONT_SCALE_CEILING,
  opacity,
  sizes,
  spacing,
  typography,
} from '@tides/styleguide'
import { useUnderlineFade } from './hooks/use-underline-fade'
import { byScheme, useTheme } from '../../theme'

type Tone = 'sage' | 'tertiary' | 'secondary'

type Scale = 'default' | 'whisper' | 'chrome'

type Surface = 'canvas' | 'plate'

type QuietActionProps = {
  label: string
  onPress?: () => void
  scale?: Scale
  disabled?: boolean
  selected?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
  tone?: Tone
  surface?: Surface
  trailing?: ReactNode
  maxFontSizeMultiplier?: number
}

const HIT_SLOP = { top: 12, bottom: 12, left: 12, right: 12 } as const

const WHISPER_VERTICAL_SLOP =
  (sizes.touchTarget.comfortable - typography.bodySmall.lineHeight) / 2

const WHISPER_HIT_SLOP = {
  top: WHISPER_VERTICAL_SLOP,
  bottom: WHISPER_VERTICAL_SLOP,
  left: spacing[4],
  right: spacing[4],
} as const

const CHROME_VERTICAL_SLOP =
  (sizes.touchTarget.min - typography.action.lineHeight) / 2

const CHROME_HIT_SLOP = {
  top: CHROME_VERTICAL_SLOP,
  bottom: CHROME_VERTICAL_SLOP,
  left: spacing[4],
  right: spacing[4],
} as const

const scales = {
  default: {
    text: typography.action,
    hitSlop: HIT_SLOP,
    clamp: {},
  },
  whisper: {
    text: typography.bodySmall,
    hitSlop: WHISPER_HIT_SLOP,
    clamp: {
      numberOfLines: 1,
      ellipsizeMode: 'tail',
      maxFontSizeMultiplier: HELD_PLACE_FONT_SCALE_CEILING,
    },
  },
  chrome: {
    text: typography.action,
    hitSlop: CHROME_HIT_SLOP,
    clamp: {
      numberOfLines: 1,
      ellipsizeMode: 'tail',
      maxFontSizeMultiplier: sizes.fontScaleCeiling.chrome,
    },
  },
} as const

const paletteFor = byScheme((colors): Record<Tone, { ink: string; underline: string }> => ({
  sage: {
    ink: colors.sage.ink,
    underline: colors.sage.emph,
  },
  tertiary: {
    ink: colors.text.tertiary,
    underline: colors.ink.faint,
  },
  secondary: {
    ink: colors.text.secondary,
    underline: colors.ink.faint,
  },
}))

const selectedInkFor = byScheme((colors) => colors.text.primary)

const tertiaryOnPlateInkFor = byScheme((colors) => colors.text.tertiaryOnSurface)

export const QuietAction = ({
  label,
  onPress,
  tone = 'secondary',
  surface = 'canvas',
  scale = 'default',
  disabled = false,
  selected = false,
  accessibilityLabel,
  accessibilityHint,
  trailing,
  maxFontSizeMultiplier,
}: QuietActionProps) => {
  const { scheme } = useTheme()
  const palette = paletteFor(scheme)
  const { animatedStyle, handlePressIn, handlePressOut } = useUnderlineFade()
  const { ink: canvasInk, underline: pressUnderline } = palette[tone]
  const toneInk = tone === 'tertiary' && surface === 'plate' ? tertiaryOnPlateInkFor(scheme) : canvasInk
  const ink = selected ? selectedInkFor(scheme) : toneInk
  const { text, hitSlop, clamp } = scales[scale]

  const handlePress = useCallback(() => {
    if (!onPress) return
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }, [onPress])

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, selected }}
      onPress={disabled ? undefined : handlePress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      hitSlop={hitSlop}
      disabled={disabled}
      style={[styles.root, disabled ? styles.disabled : null]}
    >
      <View style={styles.wrap}>
        <View style={styles.textBox}>
          <Text
            style={[text, { color: ink }]}
            {...clamp}
            {...(maxFontSizeMultiplier === undefined ? null : { maxFontSizeMultiplier })}
          >
            {label}
          </Text>
          <Animated.View
            pointerEvents="none"
            style={[styles.underline, { backgroundColor: pressUnderline }, animatedStyle]}
          />
        </View>
        {trailing ? <View style={styles.trailing}>{trailing}</View> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: {
    flexShrink: 0,
  },
  disabled: {
    opacity: opacity.disabled,
  },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  textBox: {
    position: 'relative',
    flexShrink: 1,
  },
  trailing: {
    marginLeft: spacing[2],
  },
  underline: {
    position: 'absolute',
    bottom: -4,
    left: 0,
    right: 0,
    height: 1,
  },
})
