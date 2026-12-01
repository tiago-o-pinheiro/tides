import { useCallback, useState } from 'react'
import { useTranslate } from '../../language'
import { FormField } from '../../../common/components'
import { OnbSubhead, type OnbMode } from '../../onboarding/components'
import { EmailAuthScreen } from '../components'
import { looksLikeEmailAddress, normalizeEmailInput } from '../lib/email-address'
import { useRecoverSubmit } from '../hooks/use-recover-submit'

export type RecoverViewProps = {
  initialEmail: string
  onBack: () => void
  onSent: (email: string) => void
  mode?: OnbMode
}

export const RecoverView = ({
  initialEmail,
  onBack,
  onSent,
  mode = 'dark',
}: RecoverViewProps) => {
  const t = useTranslate()
  const [email, setEmail] = useState(initialEmail)
  const [emailInvalid, setEmailInvalid] = useState(false)
  const { pending, run } = useRecoverSubmit(onSent)

  const handleSubmit = useCallback(() => {
    const address = normalizeEmailInput(email)
    if (!looksLikeEmailAddress(address)) {
      setEmailInvalid(true)
      return
    }
    setEmailInvalid(false)
    run(address)
  }, [email, run])

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.recover.title')}
      sub={<OnbSubhead mode={mode}>{t('auth.email.recover.sub')}</OnbSubhead>}
      onBack={onBack}
      commitLabel={
        pending ? t('auth.email.recover.cta.loading') : t('auth.email.recover.cta')
      }
      onCommit={handleSubmit}
      commitDisabled={email.trim().length === 0}
      commitLoading={pending}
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
        returnKeyType="go"
        onSubmitEditing={handleSubmit}
        hint={emailInvalid ? t('auth.email.error.email-invalid') : null}
        announceHint
      />
    </EmailAuthScreen>
  )
}
