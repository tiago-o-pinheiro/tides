import { Text, View } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import * as Haptics from 'expo-haptics'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import { ChromeGlyph, Pressable, QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

type AwarenessOffConfirmProps = {
  onCommit: () => void
  onCancel: () => void
  isSaving: boolean
}

export const AwarenessOffConfirm = ({ onCommit, onCancel, isSaving }: AwarenessOffConfirmProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const titleLineHeight = useCappedLineHeight(
    typography.body.lineHeight,
    sizes.fontScaleCeiling.title,
  )
  const bodyLineHeight = useCappedLineHeight(
    typography.body.lineHeight,
    sizes.fontScaleCeiling.title,
  )
  const labelLineHeight = useCappedLineHeight(
    typography.action.lineHeight,
    sizes.button.labelFontScaleCeiling,
  )

  const fade = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.background).easing(easing.gentle),
        exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
      }

  const handleCommit = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {})
    onCommit()
  }

  return (
    <Animated.View
      {...fade}
      style={styles.container}
    >
      <View style={styles.headline}>
        <ChromeGlyph name="trash" size={sizes.explainRow.glyph} color={colors.destructive.ink} />
        <Text
          style={[styles.title, { lineHeight: titleLineHeight }]}
          maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
        >
          {t('you.data.awareness.off.confirm')}
        </Text>
      </View>
      <Text
        style={[styles.body, { lineHeight: bodyLineHeight }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.title}
      >
        {t('you.data.awareness.off.body')}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('you.data.awareness.off.commit')}
        accessibilityState={{ disabled: isSaving, busy: isSaving }}
        disabled={isSaving}
        onPress={handleCommit}
        style={styles.commit}
      >
        <Text
          style={[styles.commitLabel, { lineHeight: labelLineHeight }]}
          maxFontSizeMultiplier={sizes.button.labelFontScaleCeiling}
          numberOfLines={1}
        >
          {t('you.data.awareness.off.commit')}
        </Text>
      </Pressable>
      <View style={styles.cancel}>
        <QuietAction
          tone="tertiary"
          label={t('you.data.awareness.off.cancel')}
          onPress={onCancel}
        />
      </View>
    </Animated.View>
  )
}
