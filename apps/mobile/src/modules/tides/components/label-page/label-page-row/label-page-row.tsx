import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { usePressWash } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { formatPageDateLabel } from '../../../hooks/journey-date'
import { MOOD_WORD_KEYS } from '../../../tides.layout'
import { dateOfRow } from '../lib/row-date'
import { moodWordOfRow } from '../lib/row-mood-word'
import { stylesFor } from './styles'

type LabelPageRowProps = {
  row: Models.LabelPageRow
  first: boolean
  onOpenDay?: ((moodEntryId: string) => void) | undefined
}

const BODY_CEILING = sizes.fontScaleCeiling.body

const lightHaptic = (): void => {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
}

export const LabelPageRow = ({ row, first, onOpenDay }: LabelPageRowProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { washStyle, handlePressIn, handlePressOut } = usePressWash()
  const quoteLineHeight = useCappedLineHeight(typography.reading.lineHeight, BODY_CEILING)
  const moodLineHeight = useCappedLineHeight(typography.journeyMoodWord.lineHeight, BODY_CEILING)
  const date = formatPageDateLabel(dateOfRow(row), t, false)
  const moodWord = moodWordOfRow(row, MOOD_WORD_KEYS.map((key) => t(key)))
  const accessibilityLabel =
    moodWord.length > 0
      ? t('theme.page.row.a11y', { date, mood: moodWord, quote: row.span })
      : t('theme.page.row.a11y.no-mood', { date, quote: row.span })

  const handlePress = (): void => {
    lightHaptic()
    onOpenDay?.(row.moodEntryId)
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      disabled={onOpenDay === undefined}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.row}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      {first ? null : <View pointerEvents="none" style={styles.divider} />}
      <View style={styles.meta}>
        <Text style={styles.date} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
          {date}
        </Text>
        {moodWord.length > 0 ? (
          <Text style={[styles.mood, { lineHeight: moodLineHeight }]} maxFontSizeMultiplier={BODY_CEILING}>
            {moodWord}
          </Text>
        ) : null}
      </View>
      <Text style={[styles.quote, { lineHeight: quoteLineHeight }]} maxFontSizeMultiplier={BODY_CEILING}>
        {row.span}
      </Text>
    </Pressable>
  )
}
