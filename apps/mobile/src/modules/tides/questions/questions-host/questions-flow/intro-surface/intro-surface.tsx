import { ScrollView, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { spacing } from '@tides/styleguide'
import type { TranslationKey } from '@tides/translations'
import { ChoicePair } from '../../../../../../common/widgets'
import { useTranslate } from '../../../../../language'
import { Button, IconButton } from '@tides/ui'
import type { QuestionsIntroSurfaceProps } from '../../../questions.types'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const FRAMING_KEYS: readonly TranslationKey[] = [
  'you.questions.intro.body.1',
  'you.questions.intro.body.2',
  'you.questions.intro.body.3',
]

// The six elements of the plain block, in the order they are read. They are the
// substance of what is agreed to, so the set is also what
// questions-versions.spec.ts fingerprints — a line added or removed here without
// a repin is a stored record of a consent nobody gave.
const TERMS_KEYS: readonly TranslationKey[] = [
  'you.questions.terms.1',
  'you.questions.terms.2',
  'you.questions.terms.3',
  'you.questions.terms.4',
  'you.questions.terms.5',
  'you.questions.terms.6',
]

export const IntroSurface = ({
  headerRef,
  onAccept,
  onDecline,
  onLeave,
}: QuestionsIntroSurfaceProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()

  return (
    <View style={styles.root}>
      <View style={[styles.chrome, { paddingTop: insets.top + spacing[2] }]}>
        <IconButton
          glyph="back"
          onPress={onLeave}
          accessibilityLabel={t('you.questions.leave.a11y')}
        />
      </View>

      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + spacing[14] },
        ]}
      >
        <Text ref={headerRef} accessibilityRole="header" style={styles.title}>
          {t('you.questions.intro.title')}
        </Text>

        <View style={styles.framing}>
          {FRAMING_KEYS.map((key) => (
            <Text key={key} style={styles.framingParagraph}>
              {t(key)}
            </Text>
          ))}
        </View>

        <View style={styles.terms}>
          {TERMS_KEYS.map((key) => (
            <Text key={key} style={styles.termsLine}>
              {t(key)}
            </Text>
          ))}
        </View>

        {/* The pair stands in the reading column rather than on a floating
            footer: a footer laid over this block renders the Art. 9 line through
            the pills at every scroll position but the last (L36). In flow, the
            act cannot cover the words it is an act about. */}
        <ChoicePair style={styles.decision}>
          <Button
            variant="secondary"
            label={t('you.questions.intro.accept')}
            onPress={onAccept}
          />
          <Button
            variant="secondary"
            label={t('you.questions.intro.decline')}
            onPress={onDecline}
          />
        </ChoicePair>
      </ScrollView>
    </View>
  )
}
