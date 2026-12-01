import { SUPPORTED_LOCALES } from '@tides/translations'
import { describe, expect, it } from 'vitest'
import {
  buildAccountExistsPasswordMessage,
  buildAccountExistsProviderMessage,
  buildEmailAuthCodeMessage,
} from './messages'

const TO = 'someone@example.com'

describe('[email messages]', () => {
  it('Given a verify code, should render the confirmation message with the code and its lifetime', () => {
    const message = buildEmailAuthCodeMessage({
      to: TO,
      locale: 'en',
      purpose: 'verify',
      code: '048173',
      ttlMinutes: 15,
    })

    expect(message.to).toBe(TO)
    expect(message.subject).toBe('Your Tides code')
    expect(message.text).toContain('048173')
    expect(message.text).toContain('15 minutes')
  })

  it('Given a reset code, should render the password message, not the confirmation one', () => {
    const message = buildEmailAuthCodeMessage({
      to: TO,
      locale: 'en',
      purpose: 'reset',
      code: '048173',
      ttlMinutes: 15,
    })

    expect(message.subject).toBe('A new password for Tides')
    expect(message.text).toContain('password reset code')
  })

  it('Given a provider account, should name the provider the user actually signs in with', () => {
    const message = buildAccountExistsProviderMessage({ to: TO, locale: 'en', provider: 'Apple' })

    expect(message.text).toContain('Apple')
    expect(message.text).not.toContain('Google')
  })

  it('Given an existing password account, should point at recovery and never carry a code', () => {
    const message = buildAccountExistsPasswordMessage({ to: TO, locale: 'en' })

    expect(message.text).toContain('Forgot password')
    expect(message.text).not.toMatch(/\d{6}/)
  })

  it('Given any supported locale, should leave no unresolved interpolation in any message', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const rendered = [
        buildEmailAuthCodeMessage({ to: TO, locale, purpose: 'verify', code: '048173', ttlMinutes: 15 }),
        buildEmailAuthCodeMessage({ to: TO, locale, purpose: 'reset', code: '048173', ttlMinutes: 15 }),
        buildAccountExistsProviderMessage({ to: TO, locale, provider: 'Google' }),
        buildAccountExistsPasswordMessage({ to: TO, locale }),
      ]

      for (const message of rendered) {
        expect(`${message.subject}\n${message.text}`).not.toContain('${')
      }
    }
  })

  it('Given any supported locale, should never raise its voice — no exclamation, no countdown language', () => {
    for (const locale of SUPPORTED_LOCALES) {
      const message = buildEmailAuthCodeMessage({
        to: TO,
        locale,
        purpose: 'verify',
        code: '048173',
        ttlMinutes: 15,
      })

      expect(message.text).not.toContain('!')
      expect(message.subject).not.toContain('!')
      expect(message.text.toLowerCase()).not.toMatch(/hurry|act now|expires soon|don't lose/)
    }
  })
})
