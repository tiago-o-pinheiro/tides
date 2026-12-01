import { Text, View } from 'react-native'
import { QuietAction } from '@tides/ui'
import { useTranslate } from '../../../../language'
import { ReadingSlotFrame } from '../reading-slot-frame'
import { INVITATION_LINE_MAX_LINES, INVITATION_TITLE_MAX_LINES } from './constants'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type ReadingInvitationProps = {
  onOpenPaywall: () => void
}

const PROSE_SCALE_CEILING = 1.6

export const ReadingInvitation = ({ onOpenPaywall }: ReadingInvitationProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <ReadingSlotFrame>
      <Text
        style={styles.title}
        numberOfLines={INVITATION_TITLE_MAX_LINES}
        maxFontSizeMultiplier={PROSE_SCALE_CEILING}
      >
        {t('eco.preview.horoscope.title')}
      </Text>
      <Text
        style={styles.line}
        numberOfLines={INVITATION_LINE_MAX_LINES}
        maxFontSizeMultiplier={PROSE_SCALE_CEILING}
      >
        {t('eco.preview.horoscope.invitation')}
      </Text>
      <View style={styles.action}>
        <QuietAction
          tone="secondary"
          label={t('paywall.glimpse.cta')}
          onPress={onOpenPaywall}
          accessibilityLabel={t('paywall.glimpse.cta')}
          accessibilityHint={t('eco.preview.horoscope.title')}
        />
      </View>
    </ReadingSlotFrame>
  )
}
