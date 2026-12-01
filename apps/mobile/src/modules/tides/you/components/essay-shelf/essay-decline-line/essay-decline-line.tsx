import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../../language'
import { useDeclineHold } from './hooks/use-decline-hold'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type EssayDeclineLineProps = {
  onRestore: () => void
  onExpire: () => void
}

export const EssayDeclineLine = ({ onRestore, onExpire }: EssayDeclineLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { restoreAreaRef } = useDeclineHold({ onExpire })
  const noteLineHeight = useCappedLineHeight(
    typography.body.lineHeight,
    sizes.you.essay.proseScaleCeiling,
  )

  return (
    <View style={styles.line} accessibilityLiveRegion="polite">
      <Text
        style={[styles.note, { lineHeight: noteLineHeight }]}
        maxFontSizeMultiplier={sizes.you.essay.proseScaleCeiling}
      >
        {t('you.essay.declined')}
      </Text>
      <View ref={restoreAreaRef} collapsable={false}>
        <QuietAction
          tone="secondary"
          label={t('you.essay.action.restore')}
          accessibilityHint={t('you.essay.action.restore.a11y')}
          onPress={onRestore}
        />
      </View>
    </View>
  )
}
