import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { type TranslationKey } from './translation.types'

// Tides has two unrelated "free trial" products, and this file must only ever
// assert the one it can check.
//
// `TRIAL_DAYS` (apps/server/src/services/tides-plus/config.ts) is the
// server-granted trial set on `trialEndsAt` at account creation — no card, no
// store. Its copy is `today.trial-welcome.*` and `today.trial-ending.*`, and
// this spec pins that copy to
// TRIAL_DAYS's current value (14) because both live in a codebase this
// package can read (translations cannot import apps/server directly per the
// package dependency graph in CLAUDE.md, so this is a literal assertion
// against the constant's known value, not a live cross-package check — if
// TRIAL_DAYS ever changes, update TRIAL_DAYS_WORD below by hand, in the same
// change).
//
// `paywall.*` trial copy (`paywall.trial`, `paywall.cta`,
// `paywall.disclosure.trial.{yearly,monthly}`, `paywall.legal.footer`)
// describes a completely different product: the RevenueCat store intro offer
// on the subscription itself, rendered only when the store reports the user
// eligible for it. Its source of truth is the intro-offer duration configured
// in App Store Connect / Play Console — a number that is not stored anywhere
// in this repo. Do not assert `paywall.*` day counts here, against
// TRIAL_DAYS or any other value. Changing the paywall copy to match
// TRIAL_DAYS was tried once (commit 51276990) and was wrong: it silently
// misstated the store-compliance number for two unrelated products.
// See `.claude/design/widget-share-notifications-tech-plan.md` §4.1.

const TRIAL_DAYS_WORD = {
  en: 'Fourteen',
  es: 'Catorce',
  'pt-br': 'Catorze',
} as const

// `legal.notice.terms.trial` belongs to this list, not to the paywall's: it
// states the granted days are "given by us, not a store trial". Its sibling
// `legal.notice.terms.withdrawal` carries a different fourteen — the EU right
// of withdrawal — which must never be reconciled with TRIAL_DAYS. See
// `.claude/legal/DEFERRED-LEGAL-LEDGER.md` L37.
const SERVER_GRANTED_TRIAL_KEYS: readonly TranslationKey[] = [
  'today.trial-welcome.opening',
  'today.trial-welcome.after',
  'today.trial-ending.fact',
  'today.trial-ending.label',
  'legal.notice.terms.trial',
]

const DICTIONARIES = { en, es,  'pt-br': ptBr } as const

describe('[translations] the server-granted trial copy names TRIAL_DAYS', () => {
  for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
    const word = TRIAL_DAYS_WORD[locale as keyof typeof TRIAL_DAYS_WORD]

    it(`Given the ${locale} dictionary, should spell the granted trial length as "${word}" (any case) in every granted-trial key that states it`, () => {
      for (const key of SERVER_GRANTED_TRIAL_KEYS) {
        const copy = dictionary[key]
        const namesTheWord = copy.toLowerCase().includes(word.toLowerCase())
        expect(
          namesTheWord,
          `[${locale}] "${key}" does not name "${word}" (case-insensitive). Copy was: "${copy}"`,
        ).toBe(true)
      }
    })
  }
})
