import { useContext, type ReactNode } from 'react'
import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { sizes } from '@tides/styleguide'
import { usePressWash } from '../../hooks/use-press-wash'
import { useTheme } from '../../theme'
import { Switch } from '../switch'
import { useRowLineHeights } from './hooks/use-row-line-heights'
import { PlateRowFirstContext } from './plate-group.context'
import { stylesFor } from './styles'

type PlateRowToggle = {
  on: boolean
  onChange: (next: boolean) => void
  onLabel: string
  offLabel: string
  blocked?: boolean
  stateNote?: string
}

type PlateRowProps = {
  label: string
  labelRole?: 'action' | 'title'
  sub?: string
  subRole?: 'label' | 'date'
  leading?: ReactNode
  onPress?: () => void
  disabled?: boolean
  accessibilityLabel?: string
  accessibilityHint?: string
} & ({ trailing?: ReactNode; toggle?: never } | { toggle: PlateRowToggle; trailing?: never })

export const PlateRow = ({
  label,
  labelRole = 'action',
  sub,
  subRole = 'label',
  leading,
  trailing,
  toggle,
  onPress,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
}: PlateRowProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const first = useContext(PlateRowFirstContext)
  const { labelLineHeight, titleLineHeight, subLineHeight, dateLineHeight } = useRowLineHeights()
  const { washStyle, handlePressIn, handlePressOut } = usePressWash()

  const isTitle = labelRole === 'title'
  const isDateSub = subRole === 'date'
  const hasControl = toggle !== undefined || trailing !== undefined
  const rowStyle = [styles.row, hasControl ? styles.rowWithControl : styles.rowPlain]
  const contentStyle = disabled ? styles.disabled : null

  const content = (
    <>
      {first ? null : <View pointerEvents="none" style={styles.divider} />}
      {leading !== undefined ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.leading, contentStyle]}>
          {leading}
        </View>
      ) : null}
      <View style={[styles.text, contentStyle]}>
        <Text
          style={
            isTitle
              ? [styles.title, { lineHeight: titleLineHeight }]
              : [styles.label, { lineHeight: labelLineHeight }]
          }
          numberOfLines={isTitle ? 2 : undefined}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
        >
          {label}
        </Text>
        {sub ? (
          <Text
            style={
              isDateSub
                ? [styles.dateSub, { lineHeight: dateLineHeight }]
                : [styles.sub, { lineHeight: subLineHeight }]
            }
            maxFontSizeMultiplier={isDateSub ? sizes.fontScaleCeiling.eyebrow : sizes.fontScaleCeiling.body}
          >
            {sub}
          </Text>
        ) : null}
      </View>
      {trailing !== undefined ? <View style={contentStyle}>{trailing}</View> : null}
      {toggle ? (
        <View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={contentStyle}
        >
          <Switch
            on={toggle.on}
            onChange={toggle.onChange}
            accessibilityLabel={label}
            onLabel={toggle.onLabel}
            offLabel={toggle.offLabel}
            blocked={toggle.blocked ?? false}
            stateNote={toggle.stateNote}
          />
        </View>
      ) : null}
    </>
  )

  if (!toggle && !onPress) {
    return (
      <View
        accessible
        accessibilityRole="text"
        accessibilityLabel={sub ? `${label}, ${sub}` : label}
        style={rowStyle}
      >
        {content}
      </View>
    )
  }

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    if (toggle) toggle.onChange(!toggle.on)
    else onPress?.()
  }

  const a11y = toggle
    ? {
        accessibilityRole: 'switch' as const,
        accessibilityLabel: label,
        accessibilityHint: sub,
        accessibilityState: { checked: toggle.on, disabled },
        accessibilityValue: {
          text: toggle.stateNote ?? (toggle.on ? toggle.onLabel : toggle.offLabel),
        },
      }
    : {
        accessibilityRole: 'button' as const,
        accessibilityLabel: accessibilityLabel ?? label,
        accessibilityHint: accessibilityHint ?? sub,
        accessibilityState: { disabled },
      }

  return (
    <Pressable
      {...a11y}
      onPress={disabled ? undefined : handlePress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      disabled={disabled}
      style={rowStyle}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      {content}
    </Pressable>
  )
}
