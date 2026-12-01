import { useCallback, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { spacing, typography } from '@tides/styleguide'
import { SecretField } from '../../../common/components'
import { useTranslate } from '../../language'
import {
  OnbSubhead,
  useOnbTheme,
  type OnbMode,
} from '../../onboarding/components'
import { EmailAuthScreen } from '../components'
import { usePasswordNote } from '../hooks/use-password-note'
import { useResetSubmit } from '../hooks/use-reset-submit'

export type ResetViewProps = {
  email: string
  code: string
  onBack: () => void
  onDone: () => void
  onCodeRejected: () => void
  mode?: OnbMode
}

export const ResetView = ({
  email,
  code,
  onBack,
  onDone,
  onCodeRejected,
  mode = 'dark',
}: ResetViewProps) => {
  const t = useTranslate()
  const th = useOnbTheme(mode)
  const [password, setPassword] = useState('')
  const { note, refuse } = usePasswordNote('auth.email.password.floor')
  const { pending, run } = useResetSubmit({
    onDone,
    onCodeRejected,
    onPasswordRefused: refuse,
  })

  const handleSubmit = useCallback(() => {
    run(email, code, password)
  }, [email, code, password, run])

  return (
    <EmailAuthScreen
      mode={mode}
      title={t('auth.email.reset.title')}
      sub={<OnbSubhead mode={mode}>{t('auth.email.reset.sub')}</OnbSubhead>}
      onBack={onBack}
      commitLabel={
        pending ? t('auth.email.reset.cta.loading') : t('auth.email.reset.cta')
      }
      onCommit={handleSubmit}
      commitDisabled={password.length === 0}
      commitLoading={pending}
    >
      <SecretField
        mode={mode}
        purpose="new"
        value={password}
        onChangeText={setPassword}
        editable={!pending}
        autoFocus
        onSubmitEditing={handleSubmit}
        hint={t(note.hint)}
        hintAppendix={note.appendix ? t(note.appendix) : null}
      />

      <View style={styles.warning}>
        <Text
          maxFontSizeMultiplier={1.4}
          style={[typography.label, { color: th.inkSecondary }]}
        >
          {t('auth.email.reset.warning')}
        </Text>
      </View>
    </EmailAuthScreen>
  )
}

const styles = StyleSheet.create({
  warning: {
    marginTop: spacing[6],
  },
})
