import { type Models } from '@tides/models'
import { sizes } from '@tides/styleguide'
import { ChromeGlyph, PlateRow, RowChevron } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'

export type ThemeRowProps = {
  label: Models.LabelSummary
  word: string
  dateLabel: string
  onOpenLabel: (label: Models.LabelSummary) => void
}

export const ThemeRow = ({ label, word, dateLabel, onOpenLabel }: ThemeRowProps) => {
  const t = useTranslate()
  const { colors } = useTheme()

  return (
    <PlateRow
      label={word}
      sub={dateLabel}
      subRole="date"
      leading={<ChromeGlyph name="theme" size={sizes.themeRow.glyph} color={colors.text.secondary} />}
      trailing={<RowChevron />}
      accessibilityLabel={`${word}, ${dateLabel}`}
      accessibilityHint={t('day.label.see', { word })}
      onPress={() => onOpenLabel(label)}
    />
  )
}
