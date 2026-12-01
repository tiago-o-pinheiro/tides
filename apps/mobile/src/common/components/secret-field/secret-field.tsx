import { forwardRef, useCallback, useState } from 'react'
import { type TextInput } from 'react-native'
import { EMAIL_PASSWORD_MAX_LENGTH } from '@tides/models'
import { useTranslate } from '../../../modules/language'
import { type OnbMode } from '../../../modules/onboarding/components/onboarding.theme'
import { FormField, RevealWord, type FormFieldProps } from '../form-field'

type SecretFieldProps = Omit<FormFieldProps, 'trailing' | 'label' | 'mode'> & {
  mode: OnbMode
  purpose: 'existing' | 'new'
}

export const SecretField = forwardRef<TextInput, SecretFieldProps>(
  ({ mode, purpose, ...rest }, ref) => {
    const t = useTranslate()
    const [revealed, setRevealed] = useState(false)
    const toggle = useCallback(() => {
      setRevealed((current) => !current)
    }, [])

    const isNew = purpose === 'new'

    return (
      <FormField
        ref={ref}
        mode={mode}
        label={t('auth.email.field.password.label')}
        accessibilityLabel={t('auth.email.field.password.label')}
        secureTextEntry={!revealed}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        textContentType={isNew ? 'newPassword' : 'password'}
        autoComplete={isNew ? 'new-password' : 'password'}
        maxLength={EMAIL_PASSWORD_MAX_LENGTH}
        {...(isNew ? { passwordRules: 'minlength: 10;' } : {})}
        returnKeyType="go"
        trailing={
          <RevealWord
            mode={mode}
            revealed={revealed}
            showLabel={t('auth.email.reveal.show')}
            hideLabel={t('auth.email.reveal.hide')}
            accessibilityLabel={
              revealed
                ? t('auth.email.reveal.hide.a11y')
                : t('auth.email.reveal.show.a11y')
            }
            onToggle={toggle}
          />
        }
        {...rest}
      />
    )
  },
)

SecretField.displayName = 'SecretField'
