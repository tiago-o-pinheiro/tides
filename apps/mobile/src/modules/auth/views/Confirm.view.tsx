import { useCallback, useRef, useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { EMAIL_AUTH_CODE_LENGTH, EMAIL_PASSWORD_MIN_LENGTH } from '@tides/models'
import { layout, spacing, typography } from '@tides/styleguide'
import { CodeField, SecretField } from '../../../common/components'
import { useNoteReveal } from '../../../common/hooks/use-note-reveal'
import { useTranslate } from '../../language'
import {
  OnbSubhead,
  useOnbTheme,
  type OnbMode,
} from '../../onboarding/components'
import { EmailAuthScreen, ResendSlot } from '../components'
import { useCodeAttempts } from '../hooks/use-code-attempts'
import { useCodeClock } from '../hooks/use-code-clock'
import { useConfirmSubmit } from '../hooks/use-confirm-submit'
import { useHeldCandidatePassword } from '../hooks/use-held-candidate-password'
import { usePasswordNote } from '../hooks/use-password-note'
import { useResendSubmit } from '../hooks/use-resend-submit'
import { useResendWindow } from '../hooks/use-resend-window'

export type ConfirmViewProps = {
  email: string
  onBack: () => void
  mode?: OnbMode
}

export const ConfirmView = ({ email, onBack, mode = 'dark' }: ConfirmViewProps) => {
  const t = useTranslate()
  const th = useOnbTheme(mode)
  const { entering } = useNoteReveal()
  const codeRef = useRef<TextInput>(null)
  const passwordRef = useRef<TextInput>(null)
  const [code, setCode] = useState('')
  const [typedPassword, setTypedPassword] = useState('')

  const heldPassword = useHeldCandidatePassword()
  const needsPassword = heldPassword === null
  const password = heldPassword ?? typedPassword

  const clock = useCodeClock()
  const attempts = useCodeAttempts()
  const resendWindow = useResendWindow()
  const passwordNote = usePasswordNote('auth.email.confirm.password.hint')

  const handleCodeRejected = useCallback(() => {
    if (attempts.registerMismatch() === 'exhausted') clock.expire()
  }, [attempts, clock])

  const confirm = useConfirmSubmit({
    onCodeRejected: handleCodeRejected,
    onPasswordRejected: passwordNote.reject,
  })

  const handleResent = useCallback(() => {
    resendWindow.close()
    attempts.reset()
    setCode('')
    clock.restart()
    codeRef.current?.focus()
  }, [resendWindow, attempts, clock])

  const resend = useResendSubmit({
    onSent: handleResent,
    onPasswordRefused: passwordNote.refuse,
  })

  const handleResend = useCallback(() => {
    if (password.length < EMAIL_PASSWORD_MIN_LENGTH) {
      passwordNote.refuse('too-short')
      passwordRef.current?.focus()
      return
    }
    resend.resendConfirmation(email, password)
  }, [password, passwordNote, resend, email])

  const handleSubmit = useCallback(() => {
    if (code.length !== EMAIL_AUTH_CODE_LENGTH) return
    if (password.length === 0) {
      passwordRef.current?.focus()
      return
    }
    confirm.run(email, code, password)
  }, [code, password, confirm, email])

  const handleComplete = useCallback(() => {
    if (needsPassword && typedPassword.length === 0) {
      passwordRef.current?.focus()
      return
    }
    handleSubmit()
  }, [needsPassword, typedPassword, handleSubmit])

  const pending = confirm.pending || resend.pending
  const ready = code.length === EMAIL_AUTH_CODE_LENGTH && password.length > 0

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.confirm.title')}
      sub={
        <View>
          <OnbSubhead mode={mode}>
            {t('auth.email.confirm.sub', { email })}
          </OnbSubhead>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[
              typography.label,
              styles.subNote,
              { color: th.inkSecondary },
            ]}
          >
            {t('auth.email.confirm.note')}
          </Text>
        </View>
      }
      onBack={onBack}
      commitLabel={
        clock.expired
          ? resend.pending
            ? t('auth.email.code.resend.cta.loading')
            : t('auth.email.code.resend.cta')
          : confirm.pending
            ? t('auth.email.confirm.cta.loading')
            : t('auth.email.confirm.cta')
      }
      onCommit={clock.expired ? handleResend : handleSubmit}
      commitDisabled={!clock.expired && (!ready || pending)}
      commitLoading={pending}
    >
      <CodeField
        fieldRef={codeRef}
        mode={mode}
        value={code}
        onChange={setCode}
        onComplete={handleComplete}
        label={t('auth.email.field.code.label')}
        editable={!clock.expired && !pending}
        dimmed={clock.expired}
        autoFocus
        mismatchToken={attempts.mismatchToken}
        hint={attempts.note ? t(attempts.note.key) : null}
      />

      {clock.expired ? (
        <Animated.View entering={entering}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[typography.bodySmall, styles.leftAligned, { color: th.ink }]}
          >
            {t('auth.email.code.expired.title')}
          </Text>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[
              typography.label,
              styles.leftAligned,
              styles.expiredBody,
              { color: th.inkSecondary },
            ]}
          >
            {t('auth.email.code.expired.body')}
          </Text>
        </Animated.View>
      ) : null}

      {needsPassword ? (
        <SecretField
          ref={passwordRef}
          mode={mode}
          purpose="existing"
          value={typedPassword}
          onChangeText={setTypedPassword}
          editable={!pending}
          onSubmitEditing={handleSubmit}
          hint={t(passwordNote.note.hint)}
          hintAppendix={
            passwordNote.note.appendix ? t(passwordNote.note.appendix) : null
          }
        />
      ) : null}

      {clock.expired ? null : (
        <ResendSlot
          mode={mode}
          canResend={resendWindow.canResend}
          onResend={handleResend}
          resendLabel={t('auth.email.code.resend')}
          sentLabel={t('auth.email.code.resend.sent')}
        />
      )}
    </EmailAuthScreen>
  )
}

const styles = StyleSheet.create({
  leftAligned: {
    textAlign: 'left',
  },
  subNote: {
    marginTop: spacing[2],
    textAlign: 'left',
    paddingHorizontal: layout.screenGutter,
  },
  expiredBody: {
    marginTop: spacing[2],
  },
})
