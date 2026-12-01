import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes } from '@tides/styleguide'
import { useControlScale } from '@tides/ui'
import { useRowPress } from '../settings-row/hooks/use-row-press'
import { SettingsDot } from '../settings-dot'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

export type ChoiceListOption = {
  id: string
  label: string
  note?: string | null | undefined
}

type ChoiceListProps = {
  options: ReadonlyArray<ChoiceListOption>
  value: string
  onChange: (id: string) => void
}

export const ChoiceList = ({ options, value, onChange }: ChoiceListProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const ctl = useControlScale()
  return (
    <View style={styles.list} accessibilityRole="radiogroup">
      {options.map((option) => (
        <ChoiceOption
          key={option.id}
          option={option}
          selected={option.id === value}
          ctl={ctl}
          onPress={() => onChange(option.id)}
        />
      ))}
    </View>
  )
}

type ChoiceOptionProps = {
  option: ChoiceListOption
  selected: boolean
  ctl: number
  onPress: () => void
}

const ChoiceOption = ({ option, selected, ctl, onPress }: ChoiceOptionProps) => {
  const { colors, isLight: isLightTheme, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { washStyle, contentStyle, press } = useRowPress({
    dim: false,
    washColor: colors.sage.soft,
    onPress,
  })

  return (
    <Pressable
      onPressIn={press.handlePressIn}
      onPressOut={press.handlePressOut}
      onPress={press.handlePress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={option.label}
      accessibilityHint={option.note ?? undefined}
      style={styles.pressable}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      <Animated.View style={[styles.option, contentStyle]}>
        <View style={styles.textColumn}>
          <Text
            style={[styles.label, selected && styles.labelSelected]}
            maxFontSizeMultiplier={1.3}
          >
            {option.label}
          </Text>
          {option.note ? (
            <Text style={styles.note} maxFontSizeMultiplier={1.6}>
              {option.note}
            </Text>
          ) : null}
        </View>
        <View style={styles.dotColumn}>
          {selected ? (
            <SettingsDot
              size={Math.round(sizes.settings.choiceDot.on * ctl)}
              color={colors.sage.ink}
              glow={!isLightTheme}
            />
          ) : isLightTheme ? (
            <SettingsDot
              size={Math.round(sizes.settings.choiceDot.on * ctl)}
              color={colors.text.tertiary}
              ring
            />
          ) : (
            <SettingsDot
              size={Math.round(sizes.settings.choiceDot.off * ctl)}
              color={colors.ink.hairline}
            />
          )}
        </View>
      </Animated.View>
    </Pressable>
  )
}
