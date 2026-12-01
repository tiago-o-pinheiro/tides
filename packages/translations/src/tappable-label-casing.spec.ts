import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const DICTIONARIES: Record<string, Record<string, string>> = { en, es, 'pt-br': ptBr }

const TAPPABLE_LABEL_KEYS = [
  'onboarding.apple.cta',
  'onboarding.apple.cta.loading',
  'onboarding.google.cta',
  'onboarding.google.cta.loading',
  'app.fallback.action',
  'popup.action.close',
  'sheet.action.close',
  'entry.place.ask.none',
  'day.kept.continue',
  'day.kept.discard',
  'notice.horoscope.read-whole',
  'notice.horoscope.share',
  'you.birth.date.revisit',
  'you.data.delete.subscription.manage',
  'today.insight.cue',
  'you.notifications.master.aside.open-settings',
  'you.notifications.master.aside.allow',
  'paywall.plans.retry',
  'you.questions.offer.action',
  'auth.email.reveal.show',
  'auth.email.reveal.hide',
  'auth.email.signin.cta',
  'auth.email.signin.cta.loading',
  'auth.email.signin.forgot',
  'auth.email.signin.create',
  'auth.email.signin.pending.cta',
  'auth.email.create.cta',
  'auth.email.create.cta.loading',
  'auth.email.confirm.cta',
  'auth.email.confirm.cta.loading',
  'auth.email.code.resend',
  'auth.email.code.resend.cta',
  'auth.email.code.resend.cta.loading',
  'auth.email.recover.cta',
  'auth.email.recover.cta.loading',
  'auth.email.recover.confirm.cta',
  'auth.email.reset.cta',
  'auth.email.reset.cta.loading',
  'today.line.open.drop',
  'entry.compose.resuming.detach',
  'you.questions.pass',
  'auth.email.create.signin',
  'entry.compose.discard',
  'entry.compose.discard.undo',
] as const

const CTA_KEY_PATTERN = /\.cta(\.loading)?$/

const STARTS_UPPERCASE = /^¿?\p{Lu}/u
const STRAIGHT_APOSTROPHE_BETWEEN_LETTERS = /\p{L}'\p{L}/u

describe('[translations] tappable labels use sentence case', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    it(`Given the ${locale} dictionary, should open every listed tappable label with a capital`, () => {
      const offenders = TAPPABLE_LABEL_KEYS.filter((key) => !STARTS_UPPERCASE.test(dictionary[key] ?? ''))

      expect(offenders).toEqual([])
    })

    it(`Given the ${locale} dictionary, should open every *.cta and *.cta.loading value with a capital`, () => {
      const ctaKeys = Object.keys(dictionary).filter((key) => CTA_KEY_PATTERN.test(key))
      const offenders = ctaKeys.filter((key) => !STARTS_UPPERCASE.test(dictionary[key] ?? ''))

      expect(ctaKeys.length).toBeGreaterThan(0)
      expect(offenders).toEqual([])
    })
  }

  it('Given the list, should name only keys that exist in every locale', () => {
    for (const dictionary of Object.values(DICTIONARIES)) {
      expect(TAPPABLE_LABEL_KEYS.filter((key) => dictionary[key] === undefined)).toEqual([])
    }
  })
})

describe('[translations] English typography', () => {
  it('Given the en dictionary, should carry no straight apostrophe between letters', () => {
    const offenders = Object.entries(en)
      .filter(([, value]) => STRAIGHT_APOSTROPHE_BETWEEN_LETTERS.test(value))
      .map(([key]) => key)

    expect(offenders).toEqual([])
  })
})
