import { type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { SettingsDot } from '../settings-dot'
import { useRowPress } from './hooks/use-row-press'
import { stylesFor } from './styles'
import { RowChevron } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'

type SettingsRowProps = {
  label: string
  indent?: boolean
  felt?: string | null | undefined
  value?: string | null | undefined
  valueMuted?: boolean
  valueDot?: boolean
  sub?: string | null | undefined
  subFelt?: boolean
  subFailed?: boolean
  stateNote?: string | null | undefined
  clay?: boolean
  dim?: boolean
  control?: ReactNode
  chevron?: boolean
  accessibilityHint?: string | undefined
  onPress?: (() => void) | undefined
}

export const SettingsRow = ({
  label,
  indent = false,
  felt,
  value,
  valueMuted = false,
  valueDot = false,
  sub,
  subFelt = false,
  subFailed = false,
  stateNote,
  clay = false,
  dim = false,
  control,
  chevron = false,
  accessibilityHint: hintOverride,
  onPress,
}: SettingsRowProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const washColor = clay ? colors.destructive.soft : colors.sage.soft
  const { washStyle, contentStyle, press } = useRowPress({ dim, washColor, onPress })

  const hasValue = value != null && value !== ''
  const accessibilityLabel = hasValue ? `${label}. ${value}` : label
  const accessibilityHint =
    hintOverride ?? ([sub, stateNote].filter(Boolean).join('. ') || undefined)

  return (
    <Pressable
      onPressIn={press.handlePressIn}
      onPressOut={press.handlePressOut}
      onPress={press.handlePress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={styles.pressable}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      <Animated.View style={[styles.rowInner, indent && styles.rowIndented, contentStyle]}>
        <View style={styles.textColumn}>
          <Text
            style={[
              indent ? styles.labelIndented : styles.label,
              clay ? styles.labelClay : null,
            ]}
            maxFontSizeMultiplier={1.3}
          >
            {label}
          </Text>
          {felt ? (
            <Text style={styles.felt} maxFontSizeMultiplier={1.6}>
              {felt}
            </Text>
          ) : null}
          {hasValue ? (
            <View style={styles.valueRow}>
              {valueDot ? (
                <View style={styles.valueDotWrap}>
                  <SettingsDot size={4} color={colors.ink.rule} />
                </View>
              ) : null}
              <Text
                style={[styles.value, valueMuted && styles.valueMuted]}
                maxFontSizeMultiplier={1.3}
              >
                {value}
              </Text>
            </View>
          ) : null}
          {sub ? (
            <Text
              style={[
                subFelt ? styles.subFelt : styles.sub,
                subFailed ? styles.subFailed : null,
              ]}
              maxFontSizeMultiplier={1.6}
            >
              {sub}
            </Text>
          ) : null}
          {stateNote ? (
            <Text style={styles.stateNote} maxFontSizeMultiplier={1.6}>
              {stateNote}
            </Text>
          ) : null}
        </View>
        {control || chevron ? (
          <View style={styles.controlColumn}>
            {control ?? (chevron ? <RowChevron tone={clay ? 'destructive' : 'default'} /> : null)}
          </View>
        ) : null}
      </Animated.View>
    </Pressable>
  )
}
