import { Pressable, Text, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes, typography } from '@tides/styleguide'
import { type Models } from '@tides/models'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import { AlmanacPlate } from '../../../echoes/ledger-plate'
import { useContactCardPress } from '../../../echoes/contact-card/hooks/use-contact-card-press'
import { localDateString } from '../../../lib/local-date'
import { type ImpressionVariant } from '../../lib/foot-row'
import { renderImpression } from '../../lib/render-impression'
import { ImpressionSentence } from '../impression-sentence'
import { EYEBROW_SCALE_CEILING, STATE_SCALE_CEILING } from './constants'
import { stylesFor } from './styles'

type ImpressionCardProps = {
  impression: Models.AwarenessImpression
  variant: ImpressionVariant
  onOpen: (impression: Models.AwarenessImpression) => void
}

export const ImpressionCard = ({ impression, variant, onOpen }: ImpressionCardProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const { washStyle, handleOpen, handlePressIn, handlePressOut } =
    useContactCardPress(reduceMotion)
  const stateLineHeight = useCappedLineHeight(typography.label.lineHeight, STATE_SCALE_CEILING)

  const { parts, sentence } = renderImpression(impression, t, localDateString(new Date()))
  const isConfirmed = impression.state === 'confirmed'
  const isInert = variant === 'echoes' && isConfirmed
  const eyebrow = variant === 'echoes' ? t('awareness.echoes.eyebrow') : null
  const showsStateLine = variant === 'page' && isConfirmed
  const label = [
    eyebrow,
    sentence,
    isConfirmed ? t('awareness.state.confirmed') : null,
  ]
    .filter((part): part is string => part !== null)
    .join('. ')

  const body = (
    <AlmanacPlate variant="raised">
      <Animated.View style={[styles.wash, washStyle]}>
        {eyebrow === null ? null : (
          <Text
            style={styles.eyebrow}
            numberOfLines={1}
            maxFontSizeMultiplier={EYEBROW_SCALE_CEILING}
          >
            {eyebrow}
          </Text>
        )}
        <View style={eyebrow === null ? undefined : styles.sentence}>
          <ImpressionSentence parts={parts} register={isConfirmed ? 'ink' : 'pencil'} />
        </View>
        {showsStateLine ? (
          <Text
            style={[styles.stateLine, { lineHeight: stateLineHeight }]}
            maxFontSizeMultiplier={STATE_SCALE_CEILING}
          >
            {t('awareness.state.confirmed')}
          </Text>
        ) : null}
      </Animated.View>
    </AlmanacPlate>
  )

  if (isInert) {
    return (
      <View accessible accessibilityLabel={label}>
        {body}
      </View>
    )
  }

  const handlePress = (): void => {
    handleOpen()
    onOpen(impression)
  }

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={t(isConfirmed ? 'awareness.review.change.a11y' : 'awareness.echoes.a11y')}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
    >
      {body}
    </Pressable>
  )
}
