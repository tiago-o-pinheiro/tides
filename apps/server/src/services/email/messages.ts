import {
  translate,
  type SupportedLocale,
  type TranslationKey,
} from '@tides/translations'
import { APP_NAME } from '../../core/constants/app.constants'
import type { EmailMessage } from './email.types'

export const EMAIL_AUTH_PURPOSES = { verify: 'verify', reset: 'reset' } as const
export type EmailAuthPurpose =
  (typeof EMAIL_AUTH_PURPOSES)[keyof typeof EMAIL_AUTH_PURPOSES]

export const PROVIDER_LABELS = { google: 'Google', apple: 'Apple' } as const
export type ProviderLabel = (typeof PROVIDER_LABELS)[keyof typeof PROVIDER_LABELS]

const CODE_KEYS: Record<EmailAuthPurpose, { subject: TranslationKey; body: TranslationKey }> = {
  verify: { subject: 'email.confirm.subject', body: 'email.confirm.body' },
  reset: { subject: 'email.reset.subject', body: 'email.reset.body' },
}

const render = (
  id: TranslationKey,
  locale: SupportedLocale,
  replace: Record<string, string>,
): string => translate({ id, replace: { appName: APP_NAME, ...replace } }, locale)

export const buildEmailAuthCodeMessage = (params: {
  to: string
  locale: SupportedLocale
  purpose: EmailAuthPurpose
  code: string
  ttlMinutes: number
}): EmailMessage => {
  const keys = CODE_KEYS[params.purpose]
  const replace = { code: params.code, minutes: String(params.ttlMinutes) }
  return {
    to: params.to,
    subject: render(keys.subject, params.locale, replace),
    text: render(keys.body, params.locale, replace),
  }
}

export const buildAccountExistsProviderMessage = (params: {
  to: string
  locale: SupportedLocale
  provider: ProviderLabel
}): EmailMessage => ({
  to: params.to,
  subject: render('email.account-exists-provider.subject', params.locale, {}),
  text: render('email.account-exists-provider.body', params.locale, {
    provider: params.provider,
  }),
})

export const buildAccountExistsPasswordMessage = (params: {
  to: string
  locale: SupportedLocale
}): EmailMessage => ({
  to: params.to,
  subject: render('email.account-exists-password.subject', params.locale, {}),
  text: render('email.account-exists-password.body', params.locale, {}),
})
