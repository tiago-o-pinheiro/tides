import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { sizes, typography } from '@tides/styleguide'
import { RowChevron, usePressWash } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { useCachedHoroscopeOpening, useCachedHoroscopeTitle } from '../hooks/use-cached-horoscope-title'
import { stylesFor } from './styles'

export const HoroscopeDoorRow = ({ onPress }: { onPress: () => void }) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const title = useCachedHoroscopeTitle()
  const opening = useCachedHoroscopeOpening()
  const { washStyle, handlePressIn, handlePressOut } = usePressWash()
  const labelLineHeight = useCappedLineHeight(typography.label.lineHeight, sizes.fontScaleCeiling.chrome)
  const titleLineHeight = useCappedLineHeight(typography.title4.lineHeight, sizes.fontScaleCeiling.title)
  const subLineHeight = useCappedLineHeight(typography.label.lineHeight, sizes.fontScaleCeiling.body)
  const label = t('echoes.sky.horoscope')

  const handlePress = (): void => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onPress()
  }

  return (
    <Pressable
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={[label, title ?? t('echoes.sky.cold'), opening].filter((part) => part !== null).join('. ')}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
      <View pointerEvents="none" style={styles.divider} />
      <View style={styles.content}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, { lineHeight: labelLineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.chrome}>
            {label}
          </Text>
          <RowChevron />
        </View>
        {title === null ? (
          <Text style={[styles.sub, { lineHeight: subLineHeight }]} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
            {t('echoes.sky.cold')}
          </Text>
        ) : (
          <Text
            style={[styles.title, { lineHeight: titleLineHeight }]}
            numberOfLines={2}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          >
            {title}
          </Text>
        )}
      </View>
    </Pressable>
  )
}
