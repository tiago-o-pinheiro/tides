import { Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { Button, ChromeGlyph, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../language'
import { weeklyRangeLabel } from '../lib/weekly-range'
import { sectionMotion } from '../section-motion'
import { type SectionMotionProps } from '../section-motion.types'
import { stylesFor } from './styles'

type LetterBoxProps = SectionMotionProps & {
  weekly: Models.InsightItem | null
  onOpen: (weekly: Models.InsightItem) => void
}

export const LetterBox = ({ weekly, onOpen, entering, layout }: LetterBoxProps) => {
  const t = useTranslate()
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const eyebrowLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, sizes.fontScaleCeiling.eyebrow)
  const titleLineHeight = useCappedLineHeight(typography.title3.lineHeight, sizes.fontScaleCeiling.title)
  if (weekly === null || weekly.body.trim().length === 0) return null
  const range = weeklyRangeLabel(weekly, t)

  return (
    <Animated.View {...sectionMotion({ entering, layout })}>
      <Plate>
        <View style={styles.body}>
          <View style={styles.eyebrowRow}>
            <ChromeGlyph name="letter" size={sizes.boxHeader.glyph} color={colors.text.secondary} />
            <Text
              style={[styles.eyebrow, { lineHeight: eyebrowLineHeight }]}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}
            >
              {range === null ? t('echoes.letter.title') : t('echoes.letter.eyebrow', { range })}
            </Text>
          </View>
          <Text
            style={[styles.title, { lineHeight: titleLineHeight }]}
            numberOfLines={2}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
          >
            {weekly.title}
          </Text>
          <View style={styles.action}>
            <Button
              size="compact"
              variant="secondary"
              label={t('echoes.letter.read')}
              accessibilityHint={weekly.title}
              onPress={() => onOpen(weekly)}
            />
          </View>
        </View>
      </Plate>
    </Animated.View>
  )
}
