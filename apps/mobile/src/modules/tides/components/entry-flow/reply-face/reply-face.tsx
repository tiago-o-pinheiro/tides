import { ScrollView, Text, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { Models } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { Button, Plate, QuietAction, ScrollEdgeMask } from '@tides/ui'
import { useTheme } from '@tides/ui/theme'
import { useCappedLineHeight } from '../../../../../common/hooks/use-capped-line-height'
import { useKeyboardEdge } from '../../../../../common/hooks/use-keyboard-edge'
import { keyboardAppearanceFor, useThemePreference } from '../../../../../core/services/theme-preference'
import { useTranslate } from '../../../../language'
import { statusBarEdgeBand } from '../../../lib/scroll-edge-bands'
import { useScrollOffset } from '../../../you/hooks/use-scroll-offset'
import type { DayReading } from '../../day-page/lib/reading-of'
import { SurfaceTopBar } from '../../surface-top-bar'
import { AccessoryBar } from '../accessory-bar'
import { useAccessoryLift } from '../hooks/use-accessory-lift'
import { noteCapReadoutOf } from '../lib/note-cap-readout'
import { usePageField } from '../writing-face/hooks/use-page-field'
import type { ReplyDraft } from './hooks/use-reply-send'
import { stylesFor } from './styles'

type ReplyFaceProps = {
  draft: ReplyDraft
  reading: DayReading | null
  answer: string | null
  canReply: boolean
  onChangeText: (text: string) => void
  onSend: () => void
  onCancel: () => void
}

export const ReplyFace = ({ draft, reading, answer, canReply, onChangeText, onSend, onCancel }: ReplyFaceProps) => {
  const t = useTranslate()
  const { colors, isLight, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const preference = useThemePreference()
  const { keyboardHeight, keyboardMs } = useKeyboardEdge('leading')
  const { lift, barStyle, regionStyle } = useAccessoryLift({ keyboardHeight, keyboardMs })
  const { inputRef, scrollRef, handleSelectionChange, followCaret } = usePageField(draft.text.length, false)
  const { scrollY, handleScroll } = useScrollOffset()
  const pageLineHeight = useCappedLineHeight(typography.reading.lineHeight, sizes.fontScaleCeiling.body)
  const contextLineHeight = useCappedLineHeight(typography.voice.lineHeight, sizes.fontScaleCeiling.body)
  const cap = noteCapReadoutOf(draft.text.length, Models.REPLY_TEXT_MAX_LENGTH)
  const capLine = cap.visible
    ? t(draft.text.length >= Models.REPLY_TEXT_MAX_LENGTH ? 'reply.compose.cap.full' : 'reply.compose.cap.near')
    : null
  const context = draft.turn === 1 ? reading?.paragraphs.at(-1) : answer
  const question = draft.turn === 1 ? reading?.question : null
  const placeholder = t('reply.compose.placeholder')

  return (
    <View style={styles.face}>
      <SurfaceTopBar label={t('reply.compose.cancel')} onPress={onCancel} />
      <Animated.View style={[styles.face, regionStyle]}>
        <ScrollEdgeMask {...statusBarEdgeBand(0)} scrollY={scrollY} everyScheme>
          <ScrollView
            ref={scrollRef}
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            scrollEventThrottle={16}
            onScroll={handleScroll}
            onLayout={followCaret}
          >
            {context || question ? (
              <Plate>
                {context ? (
                  <Text
                    style={[styles.context, draft.turn === 1 ? styles.paragraph : null, { lineHeight: contextLineHeight }]}
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
                  >
                    {context}
                  </Text>
                ) : null}
                {question ? (
                  <Text
                    style={[styles.context, styles.question, { lineHeight: contextLineHeight }]}
                    maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
                  >
                    {question}
                  </Text>
                ) : null}
              </Plate>
            ) : null}
            <TextInput
              ref={inputRef}
              multiline
              scrollEnabled={false}
              value={draft.text}
              editable={!draft.checking}
              onChangeText={onChangeText}
              maxLength={Models.REPLY_TEXT_MAX_LENGTH}
              placeholder={placeholder}
              accessibilityLabel={placeholder}
              placeholderTextColor={isLight ? colors.text.placeholder : colors.text.tertiary}
              selectionColor={colors.sage.ink}
              cursorColor={colors.sage.ink}
              keyboardAppearance={keyboardAppearanceFor(preference.scheme, preference.isPinned)}
              maxFontSizeMultiplier={sizes.fontScaleCeiling.body}
              onSelectionChange={handleSelectionChange}
              onContentSizeChange={followCaret}
              onFocus={followCaret}
              style={[styles.field, { lineHeight: pageLineHeight }]}
            />
          </ScrollView>
        </ScrollEdgeMask>
        <View style={styles.notes} accessibilityLiveRegion="polite">
          {capLine ? (
            <Text
              style={styles.note}
              maxFontSizeMultiplier={sizes.field.fontScaleCeiling.note}
              accessibilityLabel={capLine}
            >
              {cap.glyph} {capLine}
            </Text>
          ) : null}
          {draft.offline ? (
            <Text style={styles.note} maxFontSizeMultiplier={sizes.field.fontScaleCeiling.note}>
              {t('reply.compose.offline')}
            </Text>
          ) : null}
        </View>
      </Animated.View>
      <AccessoryBar barStyle={barStyle} lift={lift}>
        <View style={styles.actions}>
          <QuietAction
            label={t('reply.compose.cancel')}
            onPress={onCancel}
            tone="secondary"
            scale="chrome"
            maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          />
          <Button
            label={t(draft.turn === 1 ? 'reply.compose.send' : 'reply.compose.send.2')}
            disabled={!canReply || draft.checking === true || draft.text.trim().length === 0}
            onPress={onSend}
          />
        </View>
      </AccessoryBar>
    </View>
  )
}
