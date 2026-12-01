import { useCallback, useEffect, useRef, useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { QuietAction } from '@tides/ui'
import { FormField, SecretField } from '../../../common/components'
import { readPendingEmailConfirmation } from '../../../core/services/prefs'
import { useTranslate } from '../../language'
import { useOnbTheme, type OnbMode } from '../../onboarding/components'
import { EmailAuthScreen } from '../components'
import { clearCandidatePassword } from '../lib/candidate-password-hold'
import { looksLikeEmailAddress, normalizeEmailInput } from '../lib/email-address'
import { useSignInSubmit } from '../hooks/use-sign-in-submit'

export type SignInViewProps = {
  justReset: boolean
  onBack: () => void
  onCreate: () => void
  onForgot: (email: string) => void
  onFinishConfirming: (email: string) => void
  mode?: OnbMode
}

export const SignInView = ({
  justReset,
  onBack,
  onCreate,
  onForgot,
  onFinishConfirming,
  mode = 'dark',
}: SignInViewProps) => {
  const t = useTranslate()
  const th = useOnbTheme(mode)
  const passwordRef = useRef<TextInput>(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [awaitingConfirmation, setAwaitingConfirmation] = useState<string | null>(null)
  const { failed, pending, run } = useSignInSubmit()

  useEffect(() => {
    clearCandidatePassword()
    let cancelled = false
    void readPendingEmailConfirmation().then((stored) => {
      if (!cancelled) setAwaitingConfirmation(stored)
    })
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = useCallback(() => {
    const address = normalizeEmailInput(email)
    if (!looksLikeEmailAddress(address)) {
      setEmailInvalid(true)
      return
    }
    setEmailInvalid(false)
    run(address, password)
  }, [email, password, run])

  const noteStyle = [typography.label, styles.leftAligned, { color: th.inkSecondary }]
  const showPendingBlock = !justReset && awaitingConfirmation !== null

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.signin.title')}
      onBack={onBack}
      commitLabel={
        pending ? t('auth.email.signin.cta.loading') : t('auth.email.signin.cta')
      }
      onCommit={handleSubmit}
      commitDisabled={email.trim().length === 0 || password.length === 0}
      commitLoading={pending}
      ghostLabel={t('auth.email.signin.create')}
      onGhost={onCreate}
      legalLine="courtesy"
    >
      {justReset ? (
        <View style={styles.standing}>
          <Text
            maxFontSizeMultiplier={1.4}
            style={[typography.bodySmall, styles.leftAligned, { color: th.ink }]}
          >
            {t('auth.email.signin.ack.password-set')}
          </Text>
          <Text maxFontSizeMultiplier={1.4} style={[noteStyle, styles.detail]}>
            {t('auth.email.signin.ack.password-set.detail')}
          </Text>
        </View>
      ) : null}

      {showPendingBlock ? (
        <View style={styles.standing}>
          <Text maxFontSizeMultiplier={1.4} style={noteStyle}>
            {t('auth.email.signin.pending.note', { email: awaitingConfirmation })}
          </Text>
          <View style={styles.pendingCta}>
            <QuietAction
              tone="secondary"
              scale="chrome"
              maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
              label={t('auth.email.signin.pending.cta')}
              onPress={() => {
                onFinishConfirming(awaitingConfirmation)
              }}
            />
          </View>
        </View>
      ) : null}

      {failed ? (
        <Text
          accessibilityRole="alert"
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={1.4}
          style={noteStyle}
        >
          {t('auth.email.signin.error')}
        </Text>
      ) : null}

      <FormField
        mode={mode}
        label={t('auth.email.field.email.label')}
        accessibilityLabel={t('auth.email.field.email.label')}
        placeholder={t('auth.email.field.email.placeholder')}
        value={email}
        onChangeText={setEmail}
        editable={!pending}
        autoFocus
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="emailAddress"
        autoComplete="email"
        returnKeyType="next"
        onSubmitEditing={() => passwordRef.current?.focus()}
        hint={emailInvalid ? t('auth.email.error.email-invalid') : null}
        announceHint
      />

      <View>
        <SecretField
          ref={passwordRef}
          mode={mode}
          purpose="existing"
          value={password}
          onChangeText={setPassword}
          editable={!pending}
          onSubmitEditing={handleSubmit}
        />
        <View style={styles.forgot}>
          <QuietAction
            tone="tertiary"
            scale="chrome"
            maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
            label={t('auth.email.signin.forgot')}
            onPress={() => {
              onForgot(normalizeEmailInput(email))
            }}
          />
        </View>
      </View>
    </EmailAuthScreen>
  )
}

const styles = StyleSheet.create({
  leftAligned: {
    textAlign: 'left',
  },
  standing: {
    alignItems: 'stretch',
  },
  detail: {
    marginTop: spacing[2],
  },
  pendingCta: {
    alignItems: 'flex-start',
    marginTop: spacing[2],
  },
  forgot: {
    alignItems: 'flex-start',
    marginTop: spacing[2],
  },
})
