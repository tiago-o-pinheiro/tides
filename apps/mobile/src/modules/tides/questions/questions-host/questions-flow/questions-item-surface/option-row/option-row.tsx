import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { radius, sizes, spacing, typography } from '@tides/styleguide'
import { useOptionEmphasis } from './hooks/use-option-emphasis'
import { useOptionPress } from './hooks/use-option-press'
import { byScheme, useTheme } from '@tides/ui/theme'

type OptionRowProps = {
  optionId: string
  label: string
  selected: boolean
  anyChosen: boolean
  onChoose: (optionId: string) => void
}

export const OptionRow = ({
  optionId,
  label,
  selected,
  anyChosen,
  onChoose,
}: OptionRowProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { fontScale } = useWindowDimensions()
  const { pressStyle, washStyle, handlers } = useOptionPress({
    onPress: () => onChoose(optionId),
  })
  const { inkStyle, dotStyle } = useOptionEmphasis({ selected, anyChosen })

  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      {...handlers}
    >
      <Animated.View style={[styles.row, pressStyle]}>
        <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
        <View style={styles.gutter}>
          <Animated.View
            style={[
              styles.dot,
              {
                marginTop:
                  (typography.reading.lineHeight * fontScale - sizes.questions.selectionDot) / 2,
              },
              dotStyle,
            ]}
          />
        </View>
        <Animated.Text style={[styles.label, inkStyle]}>{label}</Animated.Text>
      </Animated.View>
    </Pressable>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  row: {
    flexDirection: 'row',
    minHeight: sizes.touchTarget.comfortable,
    paddingVertical: spacing[2],
  },
  wash: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    marginHorizontal: -spacing[3],
    paddingHorizontal: spacing[3],
    borderRadius: radius.lg,
  },
  gutter: {
    width: sizes.questions.optionGutter,
  },
  dot: {
    width: sizes.questions.selectionDot,
    height: sizes.questions.selectionDot,
    borderRadius: radius.full,
    backgroundColor: colors.sage.ink,
  },
  label: {
    ...typography.reading,
    flex: 1,
  },
}))
