import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing, HELD_PLACE_FONT_SCALE_CEILING, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../../language'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type EssaySheetFootProps = {
  isKept: boolean
  keptFull: boolean
  onKeep: () => void
  onUnkeep: () => void
  onDecline: () => void
}

export const EssaySheetFoot = ({
  isKept,
  keptFull,
  onKeep,
  onUnkeep,
  onDecline,
}: EssaySheetFootProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const whisperLineHeight = useCappedLineHeight(
    typography.bodySmall.lineHeight,
    HELD_PLACE_FONT_SCALE_CEILING,
  )

  const crossfade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.normal).easing(easing.gentle),
        exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
      }

  const decline = (
    <QuietAction
      tone="secondary"
      label={t('you.essay.action.decline')}
      accessibilityHint={t('you.essay.action.decline.a11y')}
      onPress={onDecline}
    />
  )

  if (isKept) {
    return (
      <View style={styles.foot}>
        <Animated.View key="kept" {...crossfade}>
          <QuietAction
            tone="secondary"
            label={t('you.essay.action.unkeep')}
            accessibilityHint={t('you.essay.action.unkeep.a11y')}
            onPress={onUnkeep}
          />
        </Animated.View>
      </View>
    )
  }

  if (keptFull) {
    return (
      <View style={styles.foot}>
        <Animated.View key="full" style={styles.full} {...crossfade}>
          <Text
            style={[styles.whisper, { lineHeight: whisperLineHeight }]}
            maxFontSizeMultiplier={HELD_PLACE_FONT_SCALE_CEILING}
          >
            {t('you.essay.full')}
          </Text>
          {decline}
        </Animated.View>
      </View>
    )
  }

  return (
    <View style={styles.foot}>
      <Animated.View key="choice" style={styles.choices} {...crossfade}>
        <QuietAction
          tone="secondary"
          label={t('you.essay.action.keep')}
          accessibilityHint={t('you.essay.action.keep.a11y')}
          onPress={onKeep}
        />
        {decline}
      </Animated.View>
    </View>
  )
}
