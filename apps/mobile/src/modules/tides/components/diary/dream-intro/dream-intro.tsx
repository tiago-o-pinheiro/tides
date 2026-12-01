import { StyleSheet, Text, View } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { Button, Plate, QuietAction, SectionHeader } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useTranslate } from '../../../../language'
import { useDreamIntro } from './hooks/use-dream-intro'

export const DreamIntro = () => {
  const t = useTranslate()
  const { colors } = useTheme()
  const intro = useDreamIntro()
  if (!intro.visible) return null
  return (
    <Plate>
      <SectionHeader title={t('journey.night.intro.title')} />
      <Text
        style={[styles.body, { color: colors.text.secondary }]}
        maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
      >
        {t('journey.night.intro.body')}
      </Text>
      <View style={styles.actions}>
        <Button
          size="compact"
          variant="secondary"
          label={t('journey.night.intro.yes')}
          onPress={intro.accept}
        />
        <QuietAction label={t('journey.night.intro.not-now')} onPress={intro.dismiss} />
      </View>
    </Plate>
  )
}

const styles = StyleSheet.create({
  body: { ...typography.body, marginTop: spacing[3] },
  actions: { gap: spacing[4], marginTop: spacing[5], alignItems: 'flex-start' },
})
