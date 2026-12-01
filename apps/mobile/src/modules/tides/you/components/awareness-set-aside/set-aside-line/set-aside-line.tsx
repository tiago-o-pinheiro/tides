import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated'
import { type Models } from '@tides/models'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../../language'
import { renderImpression } from '../../../../awareness/lib/render-impression'
import { localDateString } from '../../../../lib/local-date'
import { stylesFor } from './styles'

type SetAsideLineProps = {
  impression: Models.AwarenessImpression
  restored: boolean
  onRestore: (key: string) => void
}

export const SetAsideLine = ({ impression, restored, onRestore }: SetAsideLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const ackLineHeight = useCappedLineHeight(
    typography.body.lineHeight,
    sizes.you.essay.proseScaleCeiling,
  )
  const impressionLineHeight = useCappedLineHeight(
    typography.voiceSmall.lineHeight,
    sizes.you.essay.proseScaleCeiling,
  )

  const { sentence } = renderImpression(impression, t, localDateString(new Date()))
  const crossfade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.gentle).easing(easing.gentle),
        exiting: FadeOut.duration(duration.gentle).easing(easing.gentle),
      }
  const layout = reduceMotion
    ? {}
    : { layout: LinearTransition.duration(duration.slow).easing(easing.gentle) }

  return (
    <Animated.View style={styles.item} {...layout} {...crossfade}>
      {restored ? (
        <Animated.View key="restored" accessibilityLiveRegion="polite" {...crossfade}>
          <Text
            style={[styles.ack, { lineHeight: ackLineHeight }]}
            maxFontSizeMultiplier={sizes.you.essay.proseScaleCeiling}
          >
            {t('awareness.ack.restored')}
          </Text>
        </Animated.View>
      ) : (
        <Animated.View key="line" {...crossfade}>
          <Text
            style={[styles.impression, { lineHeight: impressionLineHeight }]}
            maxFontSizeMultiplier={sizes.you.essay.proseScaleCeiling}
          >
            {sentence}
          </Text>
          <View style={styles.restore}>
            <QuietAction
              scale="chrome"
              tone="tertiary"
              label={t('awareness.action.restore')}
              accessibilityHint={t('awareness.action.restore.a11y')}
              onPress={() => onRestore(impression.key)}
            />
          </View>
        </Animated.View>
      )}
    </Animated.View>
  )
}
