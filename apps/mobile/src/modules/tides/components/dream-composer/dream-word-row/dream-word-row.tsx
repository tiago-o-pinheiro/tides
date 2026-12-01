import { StyleSheet, Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { layout, radius, sizes, spacing, typography } from '@tides/styleguide'
import { Pressable } from '@tides/ui'
import { byScheme, useTheme } from '@tides/ui/theme'

const MOOD_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const

type DreamWordRowProps = {
  prompt: string
  accessibilityLabel: string
  words: readonly string[]
  colorIdx: readonly number[]
  value: number | null
  disabled?: boolean
  onChange: (slot: number) => void
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    root: {
      paddingHorizontal: layout.screenGutter,
      paddingTop: spacing[3],
      gap: spacing[2],
    },
    prompt: {
      ...typography.eyebrow,
      color: colors.text.tertiary,
    },
    words: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing[2],
    },
    word: {
      minHeight: sizes.labelChip.height,
      paddingHorizontal: sizes.labelChip.paddingHorizontal,
      borderRadius: radius.md,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing[2],
      backgroundColor: colors.surface.card,
    },
    wordChosen: {
      backgroundColor: colors.sage.soft,
    },
    swatch: {
      width: spacing[2],
      height: spacing[2],
      borderRadius: radius.full,
    },
    wordText: {
      ...typography.journeyMoodWord,
      color: colors.text.secondary,
    },
    wordTextChosen: {
      color: colors.text.primary,
    },
  }),
)

const HIT_SLOP = { top: 6, bottom: 6, left: 4, right: 4 } as const

export const DreamWordRow = ({
  prompt,
  accessibilityLabel,
  words,
  colorIdx,
  value,
  disabled = false,
  onChange,
}: DreamWordRowProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View
      style={styles.root}
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
    >
      <Text style={styles.prompt} maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}>
        {prompt}
      </Text>
      <View style={styles.words}>
        {words.map((word, slot) => {
          const chosen = value === slot
          const moodKey = MOOD_KEYS[colorIdx[slot] ?? 2] ?? 'neutral'
          return (
            <Pressable
              key={slot}
              disabled={disabled}
              hitSlop={HIT_SLOP}
              washRadius={radius.md}
              onPress={() => {
                if (!chosen) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
                onChange(slot)
              }}
            >
              <View
                style={[styles.word, chosen ? styles.wordChosen : null]}
                accessible
                accessibilityRole="radio"
                accessibilityLabel={word}
                accessibilityState={{ checked: chosen, disabled }}
              >
                <View style={[styles.swatch, { backgroundColor: colors.mood[moodKey] }]} />
                <Text
                  style={[styles.wordText, chosen ? styles.wordTextChosen : null]}
                  numberOfLines={1}
                  maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
                >
                  {word}
                </Text>
              </View>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
