import { useCallback, useImperativeHandle, useRef, type Ref } from 'react'
import { StyleSheet, type TextInput } from 'react-native'
import Animated from 'react-native-reanimated'
import { EMAIL_AUTH_CODE_LENGTH } from '@tides/models'
import { sizes, typography } from '@tides/styleguide'
import { type OnbMode } from '../../../modules/onboarding/components/onboarding.theme'
import { useScreenReader } from '../../hooks/use-screen-reader'
import { FormField } from '../form-field'
import { useCaretPlaceholder } from './hooks/use-caret-placeholder'
import { useCodeAutoSubmit } from './hooks/use-code-auto-submit'
import { useCodeMismatch } from './hooks/use-code-mismatch'

// RN lays the tracking after the final glyph, which drags centred text left by
// half of it. This cancels that, and is a rendering correction, not spacing.
const TRACKING_COMPENSATION = typography.codeEntry.letterSpacing

const RESTING_POSITIONS = '······'

type CodeFieldProps = {
  mode: OnbMode
  value: string
  onChange: (next: string) => void
  onComplete: () => void
  label: string
  editable: boolean
  dimmed: boolean
  autoFocus?: boolean
  mismatchToken: number
  hint: string | null
  fieldRef?: Ref<TextInput>
}

export const CodeField = ({
  mode,
  value,
  onChange,
  onComplete,
  label,
  editable,
  dimmed,
  autoFocus = false,
  mismatchToken,
  hint,
  fieldRef,
}: CodeFieldProps) => {
  const inputRef = useRef<TextInput | null>(null)
  useImperativeHandle(fieldRef, () => inputRef.current as TextInput, [])
  const screenReaderOn = useScreenReader()

  const handleChange = useCallback(
    (text: string) => {
      onChange(text.replace(/[^0-9]/g, '').slice(0, EMAIL_AUTH_CODE_LENGTH))
    },
    [onChange],
  )

  const handleClear = useCallback(() => {
    onChange('')
  }, [onChange])

  useCodeAutoSubmit({
    value,
    enabled: editable && !screenReaderOn,
    onComplete,
  })

  const { placeholder, handleFocus, handleBlur } = useCaretPlaceholder(RESTING_POSITIONS)

  const { digitsStyle } = useCodeMismatch({
    mismatchToken,
    dimmed,
    onClear: handleClear,
    inputRef,
  })

  return (
    <Animated.View style={digitsStyle} pointerEvents={editable ? 'auto' : 'none'}>
      <FormField
        ref={inputRef}
        mode={mode}
        align="center"
        label={label}
        measure={sizes.field.codeMeasure}
        textStyle={[styles.entry, styles.digits]}
        value={value}
        onChangeText={handleChange}
        editable={editable}
        autoFocus={autoFocus}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={EMAIL_AUTH_CODE_LENGTH}
        returnKeyType="done"
        onSubmitEditing={onComplete}
        placeholder={placeholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        accessibilityLabel={label}
        hint={hint}
        announceHint
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  entry: { ...typography.codeEntry, fontVariant: [...typography.codeEntry.fontVariant] },
  digits: {
    paddingLeft: TRACKING_COMPENSATION,
  },
})
