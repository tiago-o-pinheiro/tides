import { Pressable, Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import { QuietAction } from '../quiet-action'
import { stylesFor } from './styles'

type WellProps = {
  quote: string
  date: string
  onDatePress?: () => void
  dateAccessibilityLabel?: string
  onOpen?: () => void
  openLabel?: string
  openAccessibilityLabel?: string
}

type WellDateProps = {
  date: string
}

const WellDate = ({ date }: WellDateProps) => {
  const { colors } = useTheme()

  return (
    <Text
      style={[typography.eyebrowDate, { color: colors.text.tertiaryOnSurface }]}
      maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
    >
      {date}
    </Text>
  )
}

export const Well = ({
  quote,
  date,
  onDatePress,
  dateAccessibilityLabel,
  onOpen,
  openLabel,
  openAccessibilityLabel,
}: WellProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={styles.well}>
      <Text
        style={[typography.reading, { color: colors.text.primary }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {quote}
      </Text>
      {onOpen && openLabel ? (
        <View style={styles.footRow}>
          <WellDate date={date} />
          <QuietAction
            scale="chrome"
            tone="secondary"
            surface="plate"
            label={openLabel}
            accessibilityLabel={openAccessibilityLabel ?? openLabel}
            onPress={onOpen}
            trailing={<ChromeGlyph name="open" size={sizes.dayPage.unfoldGlyph} color={colors.text.secondary} />}
          />
        </View>
      ) : onDatePress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dateAccessibilityLabel ?? date}
          onPress={onDatePress}
          style={styles.dateTarget}
        >
          <WellDate date={date} />
        </Pressable>
      ) : (
        <View style={styles.dateLine}>
          <WellDate date={date} />
        </View>
      )}
    </View>
  )
}
