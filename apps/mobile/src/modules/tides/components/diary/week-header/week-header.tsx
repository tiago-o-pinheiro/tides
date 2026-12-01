import { memo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { JourneyLightReflection } from '../../journey-light-reflection'

type WeekHeaderProps = {
  bucket: 'thisWeek' | 'lastWeek'
  showRecap: boolean
  afterCard?: boolean
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    row: {
      paddingLeft: layout.screenGutter,
      paddingRight: layout.screenGutter,
      paddingTop: 0,
      paddingBottom: spacing[3],
    },
    afterCard: {
      paddingTop: spacing[5],
    },
    label: {
      ...typography.eyebrowDate,
      color: colors.text.tertiary,
    },
  }),
)

const WeekHeaderComponent = ({ bucket, showRecap, afterCard = false }: WeekHeaderProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  return (
    <View style={afterCard ? [styles.row, styles.afterCard] : styles.row}>
      <Text
        style={styles.label}
        accessibilityRole="header"
        numberOfLines={1}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
      >
        {t(bucket === 'thisWeek' ? 'journey.section.thisWeek' : 'journey.section.lastWeek')}
      </Text>
      {showRecap ? <JourneyLightReflection /> : null}
    </View>
  )
}

export const WeekHeader = memo(WeekHeaderComponent)
