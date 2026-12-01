import { ScrollView, Text, TextInput, View } from 'react-native'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import { type TranslationKey } from '@tides/translations'
import { duration, easing, sizes, typography } from '@tides/styleguide'
import Animated, { FadeOut } from 'react-native-reanimated'
import { ScrollEdgeMask, UndoNotice } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { keyboardAppearanceFor, useThemePreference } from '../../../../../core/services/theme-preference'
import { useTranslate } from '../../../../language'
import { useScrollOffset } from '../../../you/hooks/use-scroll-offset'
import { ContextLine } from '../context-line'
import { type PageRoom } from '../lib/page-room'
import { restsOnJoin, type JoinedPage } from '../../../lib/same-day-join'
import { type ResumingThread } from '../../../lib/resuming-thread'
import { useFocusOnToken } from './hooks/use-focus-on-token'
import { useNewWordsReveal } from './hooks/use-new-words-reveal'
import { usePageField } from './hooks/use-page-field'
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

export type WritingFaceVoice = {
  focusToken: number
  onTapPage: () => void
}

type WritingFaceProps = {
  note: string
  onChangeNote: (note: string) => void
  placeholder: string
  onDiscardDraft: (() => void) | null
  onUndoDiscard?: (() => void) | null | undefined
  joined: JoinedPage | null
  room: PageRoom
  editNotes: { warning: boolean; keptLocally: boolean }
  resuming?: ResumingThread | null | undefined
  onDetachThread?: (() => void) | undefined
  voice?: WritingFaceVoice | undefined
}

export const WritingFace = ({
  note,
  onChangeNote,
  placeholder,
  onDiscardDraft,
  onUndoDiscard = null,
  joined,
  room,
  editNotes,
  resuming = null,
  onDetachThread,
  voice,
}: WritingFaceProps) => {
  const { colors, isLight, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()
  const contextMotion = reduceMotion ? {} : { exiting: FadeOut.duration(duration.fast).easing(easing.gentle) }
  const themePreference = useThemePreference()
  const { scrollY, handleScroll } = useScrollOffset()
  const titleLineHeight = useCappedLineHeight(typography.display.lineHeight, TITLE_CEILING)
  const pageLineHeight = useCappedLineHeight(typography.reading.lineHeight, PAGE_CEILING)
  const fadeHeight = pageLineHeight * TOP_FADE_LINES
  const { inputRef, scrollRef, handleSelectionChange, followCaret } = usePageField(note.length, restsOnJoin(note, joined))
  const { savedWords, handlePageLayout, handleSavedWordsLayout } = useNewWordsReveal({
    scrollRef,
    inputRef,
    note,
    joined,
    blankLineHeight: pageLineHeight,
    fadeHeight,
  })
  useFocusOnToken(inputRef, voice?.focusToken ?? 0)
  const typing = note.length > 0

  return (
    <View style={styles.face}>
      {onUndoDiscard ? (
        <Animated.View key="discarded" style={styles.contextLine} {...contextMotion}>
          <UndoNotice
            message={t('entry.compose.discarded')}
            actionLabel={t('entry.compose.discard.undo')}
            actionAccessibilityLabel={t('entry.compose.discard.undo.a11y')}
            onUndo={onUndoDiscard}
          />
        </Animated.View>
      ) : joined !== null ? (
        <Animated.View key="joined" style={styles.contextLine} {...contextMotion}>
          <ContextLine text={t('entry.compose.joined')} />
        </Animated.View>
      ) : resuming ? (
        <Animated.View key="resuming" style={styles.contextLine} {...contextMotion}>
          <ContextLine
            text={t('entry.compose.resuming', { thread: resuming.label })}
            action={onDetachThread ? {
              label: t('entry.compose.resuming.detach'),
              accessibilityLabel: t('entry.compose.resuming.detach.a11y'),
              accessibilityHint: t('entry.compose.resuming.detach.a11y-hint'),
              onPress: onDetachThread,
            } : undefined}
          />
        </Animated.View>
      ) : onDiscardDraft ? (
        <Animated.View key="draft" style={styles.contextLine} {...contextMotion}>
          <ContextLine
            text={t('entry.compose.draft')}
            action={{
              label: t('entry.compose.discard'),
              accessibilityLabel: t('entry.compose.discard.a11y'),
              onPress: onDiscardDraft,
            }}
          />
        </Animated.View>
      ) : null}

      <ScrollEdgeMask fadeStart={0} fadeEnd={fadeHeight} scrollY={scrollY} everyScheme>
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
          <Text
            style={[styles.title, { lineHeight: titleLineHeight }, typing ? styles.titleTyping : null]}
            accessibilityRole="header"
            maxFontSizeMultiplier={TITLE_CEILING}
          >
            {t('entry.compose.title')}
          </Text>
          <View style={styles.pageWrap} onLayout={handlePageLayout}>
            {savedWords !== null ? (
              <Text
                style={[styles.savedWordsGhost, { lineHeight: pageLineHeight }]}
                onLayout={handleSavedWordsLayout}
                maxFontSizeMultiplier={PAGE_CEILING}
                pointerEvents="none"
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
              >
                {savedWords}
              </Text>
            ) : null}
            <TextInput
              ref={inputRef}
              multiline
              scrollEnabled={false}
              value={note}
              onChangeText={onChangeNote}
              maxLength={Math.max(REFLECTION_MAX_LENGTH, note.length)}
              placeholder={placeholder}
              placeholderTextColor={isLight ? colors.text.placeholder : colors.text.tertiary}
              selectionColor={colors.sage.ink}
              cursorColor={colors.sage.ink}
              keyboardAppearance={keyboardAppearanceFor(themePreference.scheme, themePreference.isPinned)}
              maxFontSizeMultiplier={PAGE_CEILING}
              accessibilityLabel={t('entry.note.a11y')}
              accessibilityHint={placeholder}
              onSelectionChange={handleSelectionChange}
              onContentSizeChange={followCaret}
              onFocus={() => {
                followCaret()
                voice?.onTapPage()
              }}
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
        {editNotes.keptLocally ? (
          <Text style={styles.note} maxFontSizeMultiplier={NOTE_CEILING}>
            {t('entry.edit.draft-local')}
          </Text>
        ) : null}
        {editNotes.warning ? (
          <Text style={styles.note} maxFontSizeMultiplier={NOTE_CEILING}>
            {t('entry.edit.warning')}
          </Text>
        ) : null}
      </View>
    </View>
  )
}
