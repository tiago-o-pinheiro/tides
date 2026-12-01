import { TextInput, View, type ViewStyle } from 'react-native'
import Animated from 'react-native-reanimated'
import { sizes, type ThemeScheme } from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { type useEntryFlowNoteFocus } from '../hooks/use-entry-flow-note-focus'
import { type NoteCapSignal } from '../hooks/use-note-cap-signal'
import { type NoteCapReadout } from '../lib/note-cap-readout'
import { stylesFor } from '../styles'

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput)

type NoteFocus = ReturnType<typeof useEntryFlowNoteFocus>

type NoteCap = Pick<NoteCapReadout, 'visible' | 'glyph'> & Pick<NoteCapSignal, 'animatedStyle'> & {
  accessibilityLabel: string | undefined
}

type NoteFieldProps = {
  noteRef: NoteFocus['noteRef']
  value: string
  maxLength: number
  onChangeText: (next: string) => void
  placeholder: string
  accessibilityLabel: string
  keyboardAppearance: ThemeScheme | undefined
  lineHeight: number
  underlineStyle: NoteFocus['underlineStyle']
  onFocus: () => void
  onBlur: () => void
  onContentSizeChange?: (() => void) | undefined
  cap: NoteCap
  sizeStyle?: ViewStyle
  capOverlaid?: boolean
}

export const NoteField = ({
  noteRef,
  value,
  maxLength,
  onChangeText,
  placeholder,
  accessibilityLabel,
  keyboardAppearance,
  lineHeight,
  underlineStyle,
  onFocus,
  onBlur,
  onContentSizeChange,
  cap,
  sizeStyle,
  capOverlaid = false,
}: NoteFieldProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)

  return (
    <View style={styles.noteWrap}>
      <AnimatedTextInput
        ref={noteRef}
        multiline
        keyboardAppearance={keyboardAppearance}
        maxLength={maxLength}
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        onContentSizeChange={onContentSizeChange}
        placeholder={placeholder}
        placeholderTextColor={colors.text.tertiary}
        selectionColor={colors.sage.ink}
        cursorColor={colors.sage.ink}
        maxFontSizeMultiplier={sizes.field.fontScaleCeiling.input}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={placeholder}
        style={[styles.noteInput, { lineHeight }, sizeStyle, underlineStyle]}
        textAlignVertical="top"
      />
      {cap.visible ? (
        <Animated.Text
          style={[
            styles.noteEllipsis,
            capOverlaid ? styles.noteEllipsisOverlay : styles.noteEllipsisWrap,
            cap.animatedStyle,
          ]}
          accessibilityLabel={cap.accessibilityLabel}
        >
          {cap.glyph}
        </Animated.Text>
      ) : null}
    </View>
  )
}
