import { Text, useWindowDimensions, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { moodWordFor } from '../affect-map/mood-word'
import { isMoodSlot, ORB_KEY_BY_SLOT } from '../affect-map/lib/mood-anchors'
import { stylesFor } from './styles'

type WordBarRowProps = {
  slot: number
  days: number
  maxDays: number
}

export const WordBarRow = ({ slot, days, maxDays }: WordBarRowProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { fontScale } = useWindowDimensions()
  const wordLineHeight = useCappedLineHeight(
    typography.journeyMoodWord.lineHeight,
    sizes.fontScaleCeiling.title,
  )
  const countLineHeight = useCappedLineHeight(
    typography.label.lineHeight,
    sizes.fontScaleCeiling.body,
  )

  if (!isMoodSlot(slot)) return null

  const isStacked = fontScale > sizes.you.stackFontScale
  const orbKey = ORB_KEY_BY_SLOT[slot]
  const word = moodWordFor(t, slot)
  const count = days === 1 ? t('you.words.row.one') : t('you.words.row', { count: String(days) })
  const barWidth: `${number}%` = `${Math.round((days / Math.max(maxDays, 1)) * 100)}%`

  const wordText = (
    <Text
      style={[
        isStacked ? styles.wordStacked : styles.word,
        { color: colors.journey.moodInk[orbKey], lineHeight: wordLineHeight },
      ]}
      maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
      numberOfLines={isStacked ? undefined : 1}
    >
      {word}
    </Text>
  )
  const countText = (
    <Text
      style={[isStacked ? styles.countStacked : styles.count, { lineHeight: countLineHeight }]}
      maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
    >
      {count}
    </Text>
  )
  const bar = (
    <View
      style={isStacked ? styles.barAreaStacked : styles.barArea}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <View style={[styles.bar, { width: barWidth, backgroundColor: colors.orb[orbKey].mapCore }]} />
    </View>
  )

  return (
    <View
      accessible
      accessibilityLabel={t('you.words.row.a11y', { word, days: count })}
      style={isStacked ? styles.rowStacked : styles.row}
    >
      {isStacked ? (
        <>
          <View style={styles.rowHead}>
            {wordText}
            {countText}
          </View>
          {bar}
        </>
      ) : (
        <>
          {wordText}
          {bar}
          {countText}
        </>
      )}
    </View>
  )
}
