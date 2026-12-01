import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { layout, spacing, typography } from '@tides/styleguide'
import { Button, FooterApron } from '@tides/ui'
import { ChoicePair } from '../../../../../../common/widgets'
import { useTranslate } from '../../../../../language'
import type { QuestionsClosingSurfaceProps } from '../../../questions.types'
import { useClosingReserve } from './hooks/use-closing-reserve'
import { byScheme, useTheme } from '@tides/ui/theme'

export const ClosingSurface = ({ onKeep, onDiscard }: QuestionsClosingSurfaceProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { footerReserve, onFooterLayout } = useClosingReserve(insets.bottom)

  return (
    <View style={styles.surface}>
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          { paddingTop: insets.top + spacing[13], paddingBottom: footerReserve },
        ]}
      >
        <Text style={styles.opening}>{t('you.questions.closing.1')}</Text>
        <View style={styles.body}>
          <Text style={styles.paragraph}>{t('you.questions.closing.2')}</Text>
          <Text style={styles.paragraph}>{t('you.questions.closing.3')}</Text>
        </View>
      </ScrollView>
      <FooterApron
        color={colors.background.base}
        height={insets.bottom + spacing[7]}
      />
      <View
        onLayout={onFooterLayout}
        style={[styles.footer, { bottom: insets.bottom + spacing[7] }]}
      >
        <ChoicePair>
          <Button
            variant="secondary"
            label={t('you.questions.closing.keep')}
            onPress={onKeep}
          />
          <Button
            variant="secondary"
            label={t('you.questions.closing.discard')}
            onPress={onDiscard}
          />
        </ChoicePair>
        <Text maxFontSizeMultiplier={1.3} style={styles.note}>
          {t('you.questions.closing.note')}
        </Text>
      </View>
    </View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  surface: {
    flex: 1,
  },
  scroll: {
    paddingHorizontal: layout.screenGutter,
  },
  opening: {
    ...typography.title3,
    color: colors.text.primary,
    marginBottom: spacing[8],
  },
  body: {
    gap: spacing[4],
  },
  paragraph: {
    ...typography.body,
    color: colors.text.secondary,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: layout.screenGutter,
    backgroundColor: colors.background.base,
  },
  note: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
    marginTop: spacing[4],
  },
}))
