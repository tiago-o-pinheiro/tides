import { useCallback, useEffect, useRef, useState } from 'react'
import { TextInput, View } from 'react-native'
import { FormField, SecretField } from '../../../common/components'
import { useTranslate } from '../../language'
import { type OnbMode } from '../../onboarding/components'
import { EmailAuthScreen } from '../components'
import { looksLikeEmailAddress, normalizeEmailInput } from '../lib/email-address'
import { useCreateSubmit } from '../hooks/use-create-submit'
import { usePasswordNote } from '../hooks/use-password-note'

export type CreateViewProps = {
  initialEmail: string
  clearedAt: number | null
  onBack: () => void
  onSent: (email: string) => void
  onSignIn: () => void
  mode?: OnbMode
}

export const CreateView = ({
  initialEmail,
  clearedAt,
  onBack,
  onSent,
  onSignIn,
  mode = 'dark',
}: CreateViewProps) => {
  const t = useTranslate()
  const passwordRef = useRef<TextInput>(null)
  const [email, setEmail] = useState(initialEmail)
  const [password, setPassword] = useState('')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const { note, refuse } = usePasswordNote('auth.email.password.floor')
  const { pending, run } = useCreateSubmit({
    onSent,
    onPasswordRefused: refuse,
    onEmailRefused: () => {
      setEmailInvalid(true)
    },
  })

  // Coming back from Confirm must never re-populate what was typed here; the
  // password is held for one screen and is not navigation state.
  useEffect(() => {
    if (clearedAt === null) return
    setPassword('')
  }, [clearedAt])

  const handleSubmit = useCallback(() => {
    const address = normalizeEmailInput(email)
    if (!looksLikeEmailAddress(address)) {
      setEmailInvalid(true)
      return
    }
    setEmailInvalid(false)
    run(address, password)
  }, [email, password, run])

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.create.title')}
      onBack={onBack}
      commitLabel={
        pending ? t('auth.email.create.cta.loading') : t('auth.email.create.cta')
      }
      onCommit={handleSubmit}
      commitDisabled={email.trim().length === 0 || password.length === 0}
      commitLoading={pending}
      ghostLabel={t('auth.email.create.signin')}
      onGhost={onSignIn}
      legalLine="disclosure"
    >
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
          purpose="new"
          value={password}
          onChangeText={setPassword}
          editable={!pending}
          onSubmitEditing={handleSubmit}
          hint={t(note.hint)}
          hintAppendix={note.appendix ? t(note.appendix) : null}
        />
      </View>
    </EmailAuthScreen>
  )
}
