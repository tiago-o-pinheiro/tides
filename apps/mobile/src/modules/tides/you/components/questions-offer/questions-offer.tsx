import { StyleSheet, Text, View } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { useTranslate } from '../../../../language'
import { byScheme, useTheme } from '@tides/ui/theme'
import { Button } from '@tides/ui'

type QuestionsOfferProps = {
  onPress: () => void
  onDecline: () => void
}

export const QuestionsOffer = ({ onPress, onDecline }: QuestionsOfferProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()

  return (
    <View style={styles.root}>
      <View style={styles.utterance}>
        <Text style={styles.line}>{t('you.questions.offer.line')}</Text>
        <Text style={styles.note}>{t('you.questions.offer.cadence')}</Text>
      </View>
      <View style={styles.choices}>
        <View style={styles.choice}>
          <Button
            size="compact"
            label={t('you.questions.offer.accept')}
            accessibilityLabel={t('you.questions.offer.action.a11y')}
            onPress={onPress}
          />
        </View>
        <View style={styles.choice}>
          <Button
            size="compact"
            variant="secondary"
            label={t('you.questions.offer.decline')}
            onPress={onDecline}
          />
        </View>
      </View>
    </View>
  )
}

// The interval above belongs to the portrait, which already owns it on both
// branches; taking one here would stack 56 onto 56 and break the composition
// silently (spec §2.2). The interval below leads into the natal branch or the
// closer and is this block's alone.
const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    gap: spacing[6],
    marginBottom: spacing[13],
  },
  utterance: {
    gap: spacing[2],
  },
  line: {
    ...typography.reading,
    color: colors.text.measure,
    textAlign: 'center',
  },
  note: {
    ...typography.label,
    color: colors.text.tertiary,
    textAlign: 'center',
  },
  choices: {
    flexDirection: 'row',
    gap: spacing[4],
  },
  choice: {
    flex: 1,
  },
}))
