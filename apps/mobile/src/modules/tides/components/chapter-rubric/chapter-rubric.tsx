import { type ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { spacing, typography } from '@tides/styleguide'
import { alpha } from '@tides/utils'
import { byScheme, useTheme } from '@tides/ui/theme'

type ChapterRubricTone = 'tertiary' | 'secondary'

/**
 * `'sage'` is the default so Journey's chapter marks do not move; Echoes
 * passes `'cream'` because the coherence pass spends no sage on the page at
 * rest (TOKEN-SPEC D4, §1.3).
 */
type ChapterRubricMarkTone = 'sage' | 'cream'

type ChapterRubricProps = {
  children: ReactNode
  first?: boolean
  indent?: number
  mark?: boolean
  tone?: ChapterRubricTone
  markTone?: ChapterRubricMarkTone
  gutter?: boolean
}

const markStartFor = byScheme((colors) => colors.transparent)
const MARK_WIDTH = 40

const markEndFor = byScheme((colors): Record<ChapterRubricMarkTone, string> => ({
  sage: alpha(colors.sage.hue, 0.28),
  cream: colors.ink.hairline,
}))

const toneInkFor = byScheme((colors): Record<ChapterRubricTone, string> => ({
  tertiary: colors.text.tertiary,
  secondary: colors.text.secondary,
}))

export const ChapterRubric = ({
  children,
  first = false,
  indent = 0,
  mark = true,
  tone = 'tertiary',
  markTone = 'sage',
  gutter = true,
}: ChapterRubricProps) => {
  const { scheme } = useTheme()
  const MARK_END = markEndFor(scheme)
  const MARK_START = markStartFor(scheme)
  const TONE_INK = toneInkFor(scheme)
  const sidePadding = gutter ? spacing[6] : 0
  return (
    <View
      style={[
        styles.row,
        {
          paddingTop: first ? spacing[6] : spacing[9],
          paddingLeft: sidePadding + indent,
          paddingRight: sidePadding,
        },
      ]}
    >
      {mark ? (
        <LinearGradient
          colors={[MARK_START, MARK_END[markTone]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.mark}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        />
      ) : null}
      <Text style={[styles.text, { color: TONE_INK[tone] }]} accessibilityRole="header">
        {children}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing[3],
    paddingBottom: spacing[3],
  },
  mark: {
    width: MARK_WIDTH,
    height: 1,
    flexShrink: 0,
  },
  text: {
    ...typography.title4,
    // flexGrow keeps the label from being sized to its own intrinsic width: on Android,
    // letter-spaced text can measure a sub-pixel narrower than the line it paints, and the
    // breaker then drops the trailing grapheme onto a clipped second line ("julio" -> "juli").
    flexGrow: 1,
    flexShrink: 1,
    fontVariant: ['tabular-nums'],
  },
})
