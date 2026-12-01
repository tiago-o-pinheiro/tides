import { Text, View } from 'react-native'
import { sizes } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

export type DiaryPageErrorProps = {
  onRetry: () => void
  messageKey?: 'echoes.error' | 'journey.error'
}

export const DiaryPageError = ({ onRetry, messageKey = 'echoes.error' }: DiaryPageErrorProps) => {
  const t = useTranslate()
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={styles.wrap}>
      <Text style={styles.line} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
        {t(messageKey)}
      </Text>
      <View style={styles.retry}>
        <QuietAction tone="secondary" label={t('echoes.retry')} onPress={onRetry} />
      </View>
    </View>
  )
}
