import { describe, expect, it } from 'vitest'
import { translations as en } from './en'
import { translations as es } from './es'
import { translations as ptBr } from './pt-br'
import { JOURNAL_PROMPTS, type JournalPromptFamily } from './journal-prompt-catalog'
import { type TranslationKey } from './translation.types'

const CATALOGS = [
  { locale: 'en', dictionary: en, rainOpening: "It’s raining." },
  { locale: 'es', dictionary: es, rainOpening: 'Está lloviendo.' },
  { locale: 'pt-br', dictionary: ptBr, rainOpening: 'Está chovendo.' },
] as const

const PROMPT_KEY_PREFIX = 'entry.prompt.'

const countBy = <T extends string>(values: readonly T[]): Record<string, number> =>
  values.reduce<Record<string, number>>((counts, value) => {
    counts[value] = (counts[value] ?? 0) + 1
    return counts
  }, {})

describe('[translations] daily journaling prompt catalog', () => {
  it('Given the catalog, should hold sixty prompts with unique ids', () => {
    expect(JOURNAL_PROMPTS).toHaveLength(60)
    expect(new Set(JOURNAL_PROMPTS.map((prompt) => prompt.id)).size).toBe(60)
  })

  it('Given each prompt, should carry its family as the id prefix and its id as the key suffix', () => {
    const offenders = JOURNAL_PROMPTS.filter(
      (prompt) =>
        !prompt.id.startsWith(`${prompt.family}-`) ||
        prompt.key !== `${PROMPT_KEY_PREFIX}${prompt.id}`,
    ).map((prompt) => prompt.id)

    expect(offenders).toEqual([])
  })

  it('Given the families, should keep the authored balance', () => {
    expect(countBy(JOURNAL_PROMPTS.map((prompt) => prompt.family))).toEqual({
      body: 13,
      surroundings: 12,
      naming: 12,
      memory: 12,
      contact: 11,
    })
  })

  it('Given the context requirements, should gate twelve prompts and leave forty-eight free', () => {
    expect(countBy(JOURNAL_PROMPTS.map((prompt) => prompt.requires))).toEqual({
      none: 48,
      rain: 4,
      'daylight:shortening': 4,
      'daylight:lengthening': 4,
    })
  })

  it('Given the gentle subset for a hard day, should hold twenty-four prompts, seventeen of them context-free', () => {
    const gentle = JOURNAL_PROMPTS.filter((prompt) => prompt.lowIntensitySafe)

    expect(gentle).toHaveLength(24)
    expect(gentle.filter((prompt) => prompt.requires === 'none')).toHaveLength(17)
  })

  it('Given the gentle subset, should only ever draw from the body and the surroundings', () => {
    const gentleFamilies = new Set<JournalPromptFamily>(
      JOURNAL_PROMPTS.filter((prompt) => prompt.lowIntensitySafe).map((prompt) => prompt.family),
    )

    expect([...gentleFamilies].sort()).toEqual(['body', 'surroundings'])
  })

  it('Given the tightness prompt, should keep it out of the gentle subset', () => {
    expect(JOURNAL_PROMPTS.find((prompt) => prompt.id === 'body-06')?.lowIntensitySafe).toBe(false)
  })

  for (const { locale, dictionary, rainOpening } of CATALOGS) {
    it(`Given the ${locale} dictionary, should author every prompt as a question with no variable and no ellipsis`, () => {
      const offenders = JOURNAL_PROMPTS.filter((prompt) => {
        const text = dictionary[prompt.key].trim()
        return text.length === 0 || !text.endsWith('?') || text.includes('${') || text.includes('…')
      }).map((prompt) => prompt.id)

      expect(offenders).toEqual([])
    })

    it(`Given the ${locale} rain prompts, should open on the observed fact`, () => {
      const offenders = JOURNAL_PROMPTS.filter((prompt) => prompt.requires === 'rain')
        .filter((prompt) => !dictionary[prompt.key].startsWith(rainOpening))
        .map((prompt) => prompt.id)

      expect(offenders).toEqual([])
    })

    it(`Given the ${locale} dictionary, should carry no prompt key outside the catalog`, () => {
      const catalogued = new Set<string>(JOURNAL_PROMPTS.map((prompt) => prompt.key))
      const orphans = (Object.keys(dictionary) as TranslationKey[]).filter(
        (key) => key.startsWith(PROMPT_KEY_PREFIX) && !catalogued.has(key),
      )

      expect(orphans).toEqual([])
    })
  }

  it('Given the ES prompts, should say tiempo for weather and never clima or mengua', () => {
    const offenders = JOURNAL_PROMPTS.filter((prompt) => /\b(clima|mengua)/i.test(es[prompt.key])).map(
      (prompt) => prompt.id,
    )

    expect(offenders).toEqual([])
  })

  it('Given the PT-BR prompts, should never reach for míngua', () => {
    const offenders = JOURNAL_PROMPTS.filter((prompt) => /míngua/i.test(ptBr[prompt.key])).map(
      (prompt) => prompt.id,
    )

    expect(offenders).toEqual([])
  })
})
