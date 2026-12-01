import { memo } from 'react'
import { Text, View } from 'react-native'
import * as Haptics from 'expo-haptics'
import { radius, sizes, typography } from '@tides/styleguide'
import { MiniLabel, OpenMark, Plate, Pressable } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { CellFrame, CellThumb } from '../../../../../common/components/cell-image'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { captureHourOf, pickImageCell } from '../../../../../common/lib/image-cell'
import { useTranslate } from '../../../../language'
import type { DiaryDay } from '../../../hooks/diary-day-view'
import { stylesFor } from './styles'

const MOOD_KEYS = ['tide', 'low', 'neutral', 'good', 'great'] as const
const TITLE_LINES = 2

type DayCardProps = {
  day: DiaryDay
  variant?: 'day' | 'anniversary'
  eyebrow?: string
  onOpen: (entryId: string) => void
}

const DayCardComponent = ({ day, variant = 'day', eyebrow, onOpen }: DayCardProps) => {
  const t = useTranslate()
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const titleLineHeight = useCappedLineHeight(typography.title4.lineHeight, sizes.fontScaleCeiling.title)
  const isAnniversary = variant === 'anniversary'
  const moodKey = day.moodIdx === null ? null : (MOOD_KEYS[day.moodIdx] ?? null)
  const hour = captureHourOf(day.capturedAt, day.captureLocalHour)
  const cell = hour === null ? null : pickImageCell({ hour, colorIdx: day.moodIdx })
  const shownEyebrow = eyebrow ?? day.eyebrow
  const spoken = [shownEyebrow, day.mood, day.title, ...day.labels.map((label) => label.word)]
    .filter((part): part is string => part !== null && part.length > 0)
    .join(', ')

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onOpen(day.id)
  }

  return (
    <View style={isAnniversary ? styles.anniversaryRow : styles.row}>
      <View
        accessible
        accessibilityRole="button"
        accessibilityLabel={spoken}
        accessibilityHint={t('journey.day.open.a11y', { date: day.a11yDate })}
        onAccessibilityTap={open}
      >
        <Pressable onPress={open} washRadius={radius['2xl']}>
          <Plate variant={isAnniversary ? 'raised' : 'card'} inset="none">
            {isAnniversary && cell !== null ? (
              <CellFrame cell={cell} height={sizes.cellImage.agoCropHeight} radius={radius['2xl']} topOnly />
            ) : null}
            <View style={isAnniversary ? styles.anniversaryPlateRow : styles.plateRow}>
              {!isAnniversary && cell !== null ? <CellThumb cell={cell} /> : null}
              <View style={styles.body}>
                <View style={styles.headRow}>
                  <Text
                    style={styles.eyebrow}
                    numberOfLines={1}
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
                  >
                    {shownEyebrow}
                  </Text>
                  {day.mood.length > 0 ? (
                    <View style={styles.moodGroup}>
                      {moodKey === null ? null : (
                        <View style={[styles.moodSwatch, { backgroundColor: colors.mood[moodKey] }]} />
                      )}
                      <Text
                        style={styles.mood}
                        numberOfLines={1}
                        maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
                      >
                        {day.mood}
                      </Text>
                    </View>
                  ) : null}
                </View>
                {day.title === null ? null : (
                  <Text
                    style={[styles.title, { lineHeight: titleLineHeight }]}
                    numberOfLines={TITLE_LINES}
                    ellipsizeMode="tail"
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
                  >
                    {day.title}
                  </Text>
                )}
                {day.labels.length > 0 ? (
                  <View style={styles.labels} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    {day.labels.map((label, index) => (
                      <View
                        key={label.labelId}
                        style={index === day.labels.length - 1 ? styles.lastLabel : styles.label}
                      >
                        <MiniLabel kind={label.kind} label={label.word} />
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
              {isAnniversary ? <OpenMark /> : null}
            </View>
          </Plate>
        </Pressable>
      </View>
    </View>
  )
}

export const DayCard = memo(DayCardComponent)
