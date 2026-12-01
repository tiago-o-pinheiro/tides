import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { layout, spacing, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { useTranslate } from '../../../../../language'
import { IconButton } from '@tides/ui'
import type { QuestionsItemSurfaceProps } from '../../../questions.types'
import { useAnswerDwell } from './hooks/use-answer-dwell'
import { OptionRow } from './option-row'
import { byScheme, useTheme } from '@tides/ui/theme'

export const QuestionsItemSurface = ({
  item,
  selectedOptionId,
  headerRef,
  answerDwellingRef,
  onChoose,
  onPass,
  onBack,
}: QuestionsItemSurfaceProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { litOptionId, choose, pass, back } = useAnswerDwell({
    itemId: item.id,
    answerDwellingRef,
    onChoose,
    onPass,
    onBack,
  })

  const chosenOptionId = litOptionId ?? selectedOptionId

  return (
    <View style={styles.root}>
      <View style={[styles.chrome, { paddingTop: insets.top + spacing[2] }]}>
        <IconButton
          glyph="back"
          onPress={back}
          accessibilityLabel={t('you.questions.back.a11y')}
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
        <Text ref={headerRef} accessibilityRole="header" style={styles.question}>
          {t(item.promptKey)}
        </Text>

        <View accessibilityRole="radiogroup" style={styles.options}>
          {item.options.map((option) => (
            // Keyed by item as well as option: the surface instance survives the
            // exchange, and two items share the option id `both`.
            <OptionRow
              key={`${item.id}:${option.id}`}
              optionId={option.id}
              label={t(option.labelKey)}
              selected={option.id === chosenOptionId}
              anyChosen={chosenOptionId !== null}
              onChoose={choose}
            />
          ))}
        </View>

        <View style={styles.pass}>
          <QuietAction
            label={t('you.questions.pass')}
            tone="secondary"
            scale="default"
            onPress={pass}
          />
        </View>
      </ScrollView>
    </View>
  )
}

const stylesFor = byScheme((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  chrome: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenGutter,
  },
  content: {
    paddingHorizontal: layout.screenGutter,
    paddingTop: spacing[13],
  },
  question: {
    ...typography.title3,
    color: colors.text.primary,
  },
  options: {
    marginTop: spacing[8],
    gap: spacing[3],
  },
  pass: {
    marginTop: spacing[8],
    alignItems: 'flex-start',
  },
}))
