import { Text, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing, sizes } from '@tides/styleguide'
import { Button, ChromeGlyph, Plate, QuietAction } from '@tides/ui'
import { useReduceMotion } from '@tides/ui/hooks/use-reduce-motion'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

type ThreadCardProps = {
  thread: Models.ThreadOffer
  onKeep: () => void
  onDecline: () => void
}

export const ThreadCard = ({ thread, onKeep, onDecline }: ThreadCardProps) => {
  const { scheme, colors } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()

  if (thread.state !== 'open' && thread.state !== 'kept') return null

  const settle = FadeIn.duration(reduceMotion ? 0 : duration.gentle).easing(easing.gentle)

  return (
    <View>
      <Plate>
        <View style={styles.phrase}>
          <View style={styles.glyph}>
            <ChromeGlyph name="thread" size={sizes.dayPage.threadGlyph} color={colors.text.secondary} />
          </View>
          <Text style={styles.thread} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
            {thread.label}
          </Text>
        </View>
        {thread.state === 'kept' ? (
          <Animated.Text
            entering={settle}
            style={styles.line}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
            accessibilityLiveRegion="polite"
          >
            {t('day.thread.kept')}
          </Animated.Text>
        ) : (
          <>
            <Text style={styles.line} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
              {t('day.thread.ask')}
            </Text>
            <View style={styles.actions}>
              <Button size="compact" variant="secondary" label={t('day.thread.keep')} onPress={onKeep} />
              <QuietAction tone="secondary" surface="plate" label={t('day.thread.drop')} onPress={onDecline} />
            </View>
          </>
        )}
      </Plate>
    </View>
  )
}
