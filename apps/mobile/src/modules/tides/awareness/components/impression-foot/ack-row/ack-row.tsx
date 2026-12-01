import { type RefObject } from 'react'
import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../../language'
import { type AckKind } from '../../../lib/answer-machine'
import { stylesFor } from './styles'

type AckRowProps = {
  ack: AckKind
  onUndo: () => void
  undoAreaRef: RefObject<View | null>
}

export const AckRow = ({ ack, onUndo, undoAreaRef }: AckRowProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const noteLineHeight = useCappedLineHeight(
    typography.bodySmall.lineHeight,
    sizes.you.essay.proseScaleCeiling,
  )
  const crossfade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.normal).easing(easing.gentle),
        exiting: FadeOut.duration(duration.background).easing(easing.gentle),
      }

  return (
    <Animated.View style={styles.line} accessibilityLiveRegion="polite" {...crossfade}>
      <Text
        style={[styles.note, { lineHeight: noteLineHeight }]}
        maxFontSizeMultiplier={sizes.you.essay.proseScaleCeiling}
      >
        {t(ack === 'confirmed' ? 'awareness.ack.confirmed' : 'awareness.ack.rejected')}
      </Text>
      <View ref={undoAreaRef} collapsable={false}>
        <QuietAction
          scale="chrome"
          maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          tone="secondary"
          label={t('awareness.action.undo')}
          accessibilityHint={t('awareness.action.undo.a11y')}
          onPress={onUndo}
        />
      </View>
    </Animated.View>
  )
}
