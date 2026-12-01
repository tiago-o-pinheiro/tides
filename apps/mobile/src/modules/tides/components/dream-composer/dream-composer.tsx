import { Keyboard, ScrollView, Text, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { DREAM_TEXT_MAX_LENGTH, type Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { type TranslationKey } from '@tides/translations'
import { Button, ScrollEdgeMask } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useHaze } from '../../../../common/components'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useKeyboardEdge } from '../../../../common/hooks/use-keyboard-edge'
import { keyboardAppearanceFor, useThemePreference } from '../../../../core/services/theme-preference'
import { useTranslate } from '../../../language'
import { nightBeforeKey } from '../../hooks/diary-day-key'
import { formatPageDateLabel } from '../../hooks/journey-date'
import { MOOD_WORD_COLOR_IDX, MOOD_WORD_KEYS } from '../../tides.layout'
import { useScrollOffset } from '../../you/hooks/use-scroll-offset'
import { AccessoryBar } from '../entry-flow/accessory-bar'
import { useAccessoryLift } from '../entry-flow/hooks/use-accessory-lift'
import { useFullPageHaptic } from '../entry-flow/hooks/use-full-page-haptic'
import { useHardwareBack } from '../entry-flow/hooks/use-hardware-back'
import { usePageField } from '../entry-flow/writing-face/hooks/use-page-field'
import { pageRoomOf, type PageRoom } from '../entry-flow/lib/page-room'
import { SurfaceTopBar } from '../surface-top-bar'
import { DreamWordRow } from './dream-word-row'
import { useCarriedDreamWords } from './hooks/use-carried-dream-words'
import { useDreamDraft } from './hooks/use-dream-draft'
import { useDreamSave } from './hooks/use-dream-save'
import { stylesFor } from './styles'

const TITLE_CEILING = sizes.fontScaleCeiling.display
const PAGE_CEILING = sizes.fontScaleCeiling.body
const NOTE_CEILING = sizes.field.fontScaleCeiling.note
const TOP_FADE_LINES = 2

const ROOM_NOTE: Record<Exclude<PageRoom, null>, TranslationKey> = {
  nearing: 'entry.note.nearing-limit',
  full: 'entry.note.at-limit',
  over: 'entry.note.over-limit',
}

type DreamComposerProps = {
  readOnly?: boolean
  nightDayKey: string
  existing?: Models.DreamEntry | null
  onSaved: (dream: Models.DreamEntry) => void
  onClose: () => void
}

export const DreamComposer = ({ nightDayKey, existing = null, onSaved, onClose, readOnly = false }: DreamComposerProps) => {
  const { colors, isLight, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const haze = useHaze()
  const themePreference = useThemePreference()
  const moodWords = MOOD_WORD_KEYS.map((key) => t(key))
  const { carriedText, clearCarried } = useCarriedDreamWords(nightDayKey)
  const { draft, setWord, setText } = useDreamDraft(existing, carriedText)
  const save = useDreamSave({
    existing,
    readOnly,
    onSaved: (dream) => {
      Keyboard.dismiss()
      void clearCarried()
      onSaved(dream)
    },
    onError: () =>
      haze.show({
        message: t('entry.error.save.haze'),
        tone: 'unmet',
        dedupeKey: 'entry.save.failed',
        durationMs: 3800,
        throttleMs: 4000,
      }),
  })
  const { keyboardHeight, keyboardMs } = useKeyboardEdge('leading')
  const { lift, barStyle, regionStyle } = useAccessoryLift({ keyboardHeight, keyboardMs })
  const { scrollY, handleScroll } = useScrollOffset()
  const titleLineHeight = useCappedLineHeight(typography.display.lineHeight, TITLE_CEILING)
  const pageLineHeight = useCappedLineHeight(typography.reading.lineHeight, PAGE_CEILING)
  const { inputRef, scrollRef, handleSelectionChange, followCaret } = usePageField(
    draft.text.length,
    existing !== null,
  )
  const room = pageRoomOf(draft.text.length, DREAM_TEXT_MAX_LENGTH)
  useFullPageHaptic(room)

  const dismiss = () => {
    if (save.isPending) return
    Keyboard.dismiss()
    onClose()
  }
  useHardwareBack(true, dismiss)

  const commit = () => {
    if (readOnly || !draft.isReady || draft.word === null) return
    void save.commit({ moodSlot: draft.word, descriptor: moodWords[draft.word] ?? '', text: draft.text })
  }

  return (
    <View style={styles.flow}>
      <SurfaceTopBar
        label={t(draft.isDirty ? 'entry.action.discard' : 'entry.compose.close')}
        onPress={dismiss}
        disabled={save.isPending}
        trailing={formatPageDateLabel(nightBeforeKey(nightDayKey), t, false)}
      />

      <Animated.View style={[styles.face, regionStyle]}>
        <ScrollEdgeMask fadeStart={0} fadeEnd={pageLineHeight * TOP_FADE_LINES} scrollY={scrollY} everyScheme>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={handleScroll}
            onLayout={followCaret}
          >
            <Text style={styles.eyebrow} maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}>
              {t('dream.compose.eyebrow')}
            </Text>
            <Text
              style={[styles.title, { lineHeight: titleLineHeight }]}
              accessibilityRole="header"
              maxFontSizeMultiplier={TITLE_CEILING}
            >
              {t('entry.dream.title')}
            </Text>
            <View style={styles.pageWrap}>
              <TextInput
                ref={inputRef}
                multiline
                scrollEnabled={false}
                value={draft.text}
                onChangeText={setText}
                maxLength={DREAM_TEXT_MAX_LENGTH}
                editable={!readOnly && !save.isPending}
                placeholder={t('entry.dream.placeholder')}
                placeholderTextColor={isLight ? colors.text.placeholder : colors.text.tertiary}
                selectionColor={colors.sage.ink}
                cursorColor={colors.sage.ink}
                keyboardAppearance={keyboardAppearanceFor(themePreference.scheme, themePreference.isPinned)}
                maxFontSizeMultiplier={PAGE_CEILING}
                accessibilityLabel={t('entry.dream.a11y')}
                accessibilityHint={t('entry.dream.placeholder')}
                onSelectionChange={handleSelectionChange}
                onContentSizeChange={followCaret}
                onFocus={followCaret}
                style={[styles.page, { lineHeight: pageLineHeight }]}
              />
            </View>
          </ScrollView>
        </ScrollEdgeMask>

        <View style={styles.notes} accessibilityLiveRegion="polite">
          {room ? (
            <Text style={styles.note} maxFontSizeMultiplier={NOTE_CEILING}>
              {t(ROOM_NOTE[room])}
            </Text>
          ) : null}
        </View>

        <DreamWordRow
          prompt={t('entry.dream.dial-prompt')}
          accessibilityLabel={t('dream.word-row.a11y')}
          words={moodWords}
          colorIdx={MOOD_WORD_COLOR_IDX}
          value={draft.word}
          disabled={readOnly || save.isPending}
          onChange={setWord}
        />
      </Animated.View>

      <AccessoryBar barStyle={barStyle} lift={lift}>
        <Button
          label={t(save.isPending ? 'entry.action.saving' : 'entry.action.save')}
          variant={draft.isReady ? 'primary' : 'secondary'}
          disabled={readOnly || !draft.isReady}
          loading={save.isPending}
          onPress={commit}
        />
      </AccessoryBar>
    </View>
  )
}
