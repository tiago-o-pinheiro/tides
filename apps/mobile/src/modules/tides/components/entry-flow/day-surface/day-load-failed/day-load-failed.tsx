import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { sizes, spacing, typography } from '@tides/styleguide'
import { Button, Plate } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../../language'
import { PageBackPill } from '../../../page-back-pill'
import { PageChromeRow } from '../../../page-chrome-row'
import { stylesFor } from '../day-missing/styles'

type DayLoadFailedProps = {
  backLabel: string
  onBack: () => void
  onRetry: () => void
}

const BODY_CEILING = sizes.fontScaleCeiling.body

export const DayLoadFailed = ({ backLabel, onBack, onRetry }: DayLoadFailedProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const lineHeight = useCappedLineHeight(typography.voiceSmall.lineHeight, BODY_CEILING)

  return (
    <View style={styles.root}>
      <PageChromeRow>
        <PageBackPill label={backLabel} onPress={onBack} />
      </PageChromeRow>
      <View style={[styles.body, { paddingTop: insets.top + sizes.composer.topBar + spacing[6] }]}>
        <Plate>
          <Text style={[styles.line, { lineHeight }]} maxFontSizeMultiplier={BODY_CEILING}>
            {t('day.load.failed')}
          </Text>
        </Plate>
        <View style={styles.action}>
          <Button size="compact" variant="secondary" label={t('echoes.retry')} onPress={onRetry} />
        </View>
      </View>
    </View>
  )
}
