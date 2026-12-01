import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, TextInput } from 'react-native'
import Animated from 'react-native-reanimated'
import { EMAIL_AUTH_CODE_LENGTH } from '@tides/models'
import { spacing, typography } from '@tides/styleguide'
import { CodeField } from '../../../common/components'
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
import { useResendSubmit } from '../hooks/use-resend-submit'
import { useResendWindow } from '../hooks/use-resend-window'

export type RecoverCodeViewProps = {
  email: string
  rejectedAt: number | null
  clearedAt: number | null
  onBack: () => void
  onContinue: (code: string) => void
  mode?: OnbMode
}

export const RecoverCodeView = ({
  email,
  rejectedAt,
  clearedAt,
  onBack,
  onContinue,
  mode = 'dark',
}: RecoverCodeViewProps) => {
  const t = useTranslate()
  const th = useOnbTheme(mode)
  const { entering, exiting } = useNoteReveal()
  const codeRef = useRef<TextInput>(null)
  const [code, setCode] = useState('')

  const clock = useCodeClock()
  const attempts = useCodeAttempts()
  const resendWindow = useResendWindow()

  const handleResent = useCallback(() => {
    resendWindow.close()
    attempts.reset()
    setCode('')
    clock.restart()
    codeRef.current?.focus()
  }, [resendWindow, attempts, clock])

  const resend = useResendSubmit({ onSent: handleResent })

  const handleResend = useCallback(() => {
    resend.resendReset(email)
  }, [resend, email])

  // The reset route is the only place a recovery code can be checked, so a
  // rejection travels back here rather than surfacing on the password screen.
  const registerMismatch = attempts.registerMismatch
  const expire = clock.expire
  useEffect(() => {
    if (rejectedAt === null) return
    if (registerMismatch() === 'exhausted') expire()
  }, [rejectedAt, registerMismatch, expire])

  useEffect(() => {
    if (clearedAt === null) return
    setCode('')
  }, [clearedAt])

  const handleContinue = useCallback(() => {
    if (code.length !== EMAIL_AUTH_CODE_LENGTH) return
    onContinue(code)
  }, [code, onContinue])

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.recover.confirm.title')}
      sub={
        <Animated.View
          key={rejectedAt ?? 'arrival'}
          entering={entering}
          exiting={exiting}
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
        >
          <OnbSubhead mode={mode}>
            {rejectedAt === null
              ? t('auth.email.recover.confirm.sub', { email })
              : t('auth.email.recover.confirm.sub.rejected')}
          </OnbSubhead>
        </Animated.View>
      }
      onBack={onBack}
      commitLabel={
        clock.expired
          ? resend.pending
            ? t('auth.email.code.resend.cta.loading')
            : t('auth.email.code.resend.cta')
          : t('auth.email.recover.confirm.cta')
      }
      onCommit={clock.expired ? handleResend : handleContinue}
      commitDisabled={
        !clock.expired && (code.length !== EMAIL_AUTH_CODE_LENGTH || resend.pending)
      }
      commitLoading={resend.pending}
    >
      <CodeField
        fieldRef={codeRef}
        mode={mode}
        value={code}
        onChange={setCode}
        onComplete={handleContinue}
        label={t('auth.email.field.code.label')}
        editable={!clock.expired && !resend.pending}
        dimmed={clock.expired}
        autoFocus
        mismatchToken={attempts.mismatchToken}
        hint={attempts.note?.atEdge ? t(attempts.note.key) : null}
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
      ) : (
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
  expiredBody: {
    marginTop: spacing[2],
  },
})
