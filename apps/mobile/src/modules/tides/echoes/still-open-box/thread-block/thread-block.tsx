import { Text, View } from 'react-native'
import { sizes, typography } from '@tides/styleguide'
import { Button, ChromeGlyph } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useTranslate } from '../../../../language'
import { stylesFor } from './styles'

type ThreadBlockProps = {
  label: string
  dateLabel: string
  isKept: boolean
  pending: boolean
  onContinue: () => void
  onLetGo: () => void
}

export const ThreadBlock = ({ label, dateLabel, isKept, pending, onContinue, onLetGo }: ThreadBlockProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const labelLineHeight = useCappedLineHeight(typography.reading.lineHeight, sizes.fontScaleCeiling.body)

  return (
    <View>
      <Text style={[styles.label, { lineHeight: labelLineHeight }]} numberOfLines={3} maxFontSizeMultiplier={sizes.fontScaleCeiling.body}>
        {label}
      </Text>
      <Text style={styles.date} maxFontSizeMultiplier={sizes.fontScaleCeiling.eyebrow}>
        {dateLabel}
      </Text>
      <View style={styles.actions}>
        <Button
          size="compact"
          label={isKept ? t('day.thread.kept') : t('echoes.open.take')}
          disabled={pending || isKept}
          onPress={onContinue}
          leadingGlyph={
            isKept ? undefined : <ChromeGlyph name="write" size={sizes.button.compactGlyph} color={colors.text.primary} />
          }
        />
        <Button size="compact" variant="secondary" label={t('echoes.open.drop')} disabled={pending} onPress={onLetGo} />
      </View>
    </View>
  )
}
