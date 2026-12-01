import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'

const CATALOGS = { en, es, 'pt-br': ptBr } as const

const RETIRED_KEYS = [
  'awareness.consent.health',
  'awareness.consent.reach',
  'awareness.consent.storage',
  'awareness.consent.brazil',
  'awareness.consent.who',
  'awareness.consent.policy',
  'awareness.consent.policy.a11y',
  'awareness.consent.act',
  'awareness.consent.act.switch',
  'you.data.awareness.aside',
  'you.data.awareness.clear.label',
  'you.data.awareness.clear.hold',
  'you.data.awareness.clear.done',
  'you.data.awareness.clear.failed',
] as const

const INTRO_KEYS = [
  'awareness.consent.title',
  'awareness.consent.purpose',
  'awareness.consent.reads',
  'awareness.consent.private',
  'awareness.consent.off',
  'awareness.consent.accept',
  'awareness.consent.accept.a11y',
  'awareness.consent.decline',
  'awareness.consent.decline.a11y',
  'awareness.consent.failed',
  'you.data.awareness.toast.on',
  'you.data.awareness.toast.off',
] as const

describe('[awareness consent keys]', () => {
  it.each(Object.entries(CATALOGS))('Given %s, should carry none of the retired keys', (_locale, catalog) => {
    const present = RETIRED_KEYS.filter((key) => key in catalog)

    expect(present).toEqual([])
  })

  it.each(Object.entries(CATALOGS))('Given %s, should carry every intro key with text and no hardcoded product name', (_locale, catalog) => {
    for (const key of INTRO_KEYS) {
      const value = (catalog as Record<string, string>)[key]
      expect(value, key).toBeTruthy()
      expect(value, key).not.toMatch(/\bTides\b/)
      expect(value, key).not.toContain('!')
    }
  })

  it.each(Object.entries(CATALOGS))('Given %s, should say a switch-off deletes, and a switch-on starts fresh', (_locale, catalog) => {
    expect(catalog['you.data.awareness.toast.on']).not.toMatch(/picks up|sigue donde|continua de onde/)
    expect(catalog['you.data.awareness.toast.off']).not.toMatch(/keeps|conserva|mantém/)
  })
})
