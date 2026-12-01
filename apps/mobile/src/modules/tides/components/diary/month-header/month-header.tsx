import { memo } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { byScheme, useTheme } from '@tides/ui/theme'
import { useLanguage, useTranslate } from '../../../../language'
import { bareMonthKey } from '../../../lib/month-key'

type MonthHeaderProps = {
  monthIndex: number
  year: number | null
  afterCard?: boolean
  gutter?: boolean
}

const stylesFor = byScheme((colors) =>
  StyleSheet.create({
    band: {
      paddingHorizontal: layout.screenGutter,
      paddingTop: spacing[6],
      paddingBottom: spacing[4],
    },
    afterCard: {
      paddingTop: spacing[9],
    },
    flush: {
      paddingHorizontal: 0,
    },
    label: {
      ...typography.title3,
      color: colors.text.primary,
    },
  }),
)

const capitalizeFirst = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)

const MonthHeaderComponent = ({ monthIndex, year, afterCard = false, gutter = true }: MonthHeaderProps) => {
  const t = useTranslate()
  const { language } = useLanguage()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const month = capitalizeFirst(t(bareMonthKey(monthIndex)), language)
  return (
    <View style={[styles.band, afterCard && styles.afterCard, !gutter && styles.flush]}>
      <Text
        style={styles.label}
        accessibilityRole="header"
        numberOfLines={1}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
      >
        {year === null ? month : `${month} ${year}`}
      </Text>
    </View>
  )
}

export const MonthHeader = memo(MonthHeaderComponent)
