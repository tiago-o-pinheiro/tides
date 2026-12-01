import type { SupportedLocale } from '@tides/translations'
import { buildBoundedRegExp } from './lexicon-term-match'
import {
  EN_AGENT_VERBS,
  EN_FILLERS,
  EN_GIVES_NOUN,
  EN_NOMINALISED,
  EN_PARTICIPLE_REACHING_READER,
  EN_PARTICLES,
  EN_RELEASE_PLATITUDE,
  EN_SUBJECT,
} from './en-register-terms'
import {
  ES_AGENT_VERBS,
  ES_FILLERS,
  ES_GIVES_NOUN,
  ES_NOMINALISED,
  ES_RELEASE_PLATITUDE,
  ES_SUBJECT,
} from './es-register-terms'
import {
  PT_AGENT_VERBS,
  PT_FILLERS,
  PT_GIVES_NOUN,
  PT_NOMINALISED,
  PT_RELEASE_PLATITUDE,
  PT_SUBJECT,
} from './pt-br-register-terms'
import {
  anyOf,
  clauseWithClitic,
  outsideWorldActsPattern,
} from './register-phrase-builders'

export const REGISTER_RULES = {
  outsideWorldActs: 23,
  energy: 24,
  releasePlatitude: 25,
  nominalisedAct: 26,
} as const

export type RegisterRule = keyof typeof REGISTER_RULES
export type RegisterCheck = (typeof REGISTER_RULES)[RegisterRule]

export type RegisterPhraseEntry = {
  rule: RegisterRule
  check: RegisterCheck
  patterns: readonly RegExp[]
}

// Every entry below is derived from a NEVER list the prompts already carry:
// §1 and §2's actor rule and `energy` bullet, §2's release-platitude refusal,
// §1's nominalisation rule, and §11.3/§11.5's grammatical restatements of the
// same. Nothing here is a new editorial position — a phrase earns a place only
// by being refused in prompt text the model was already given.

// Check 24 is stated "in every language", so every locale carries the union of
// the four spellings rather than only its own.
const ENERGY_TERMS = ['energy', 'energies', 'energía', 'energías', 'energia', 'energias']

const energyEntry = (): RegisterPhraseEntry => ({
  rule: 'energy',
  check: REGISTER_RULES.energy,
  patterns: [buildBoundedRegExp(anyOf(ENERGY_TERMS), 'iu')],
})

export const REGISTER_PHRASE_TABLE: Record<SupportedLocale, readonly RegisterPhraseEntry[]> = {
  en: [
    {
      rule: 'outsideWorldActs',
      check: REGISTER_RULES.outsideWorldActs,
      patterns: [
        outsideWorldActsPattern(EN_SUBJECT, EN_FILLERS, EN_AGENT_VERBS, EN_PARTICLES),
        EN_PARTICIPLE_REACHING_READER,
        EN_GIVES_NOUN,
      ],
    },
    energyEntry(),
    { rule: 'releasePlatitude', check: REGISTER_RULES.releasePlatitude, patterns: [EN_RELEASE_PLATITUDE] },
    { rule: 'nominalisedAct', check: REGISTER_RULES.nominalisedAct, patterns: [EN_NOMINALISED] },
  ],
  es: [
    {
      rule: 'outsideWorldActs',
      check: REGISTER_RULES.outsideWorldActs,
      patterns: [
        outsideWorldActsPattern(ES_SUBJECT, ES_FILLERS, ES_AGENT_VERBS),
        clauseWithClitic(['te'], ES_FILLERS, ES_AGENT_VERBS),
        ES_GIVES_NOUN,
      ],
    },
    energyEntry(),
    { rule: 'releasePlatitude', check: REGISTER_RULES.releasePlatitude, patterns: [ES_RELEASE_PLATITUDE] },
    { rule: 'nominalisedAct', check: REGISTER_RULES.nominalisedAct, patterns: [ES_NOMINALISED] },
  ],
  'pt-br': [
    {
      rule: 'outsideWorldActs',
      check: REGISTER_RULES.outsideWorldActs,
      patterns: [
        outsideWorldActsPattern(PT_SUBJECT, PT_FILLERS, PT_AGENT_VERBS),
        clauseWithClitic(['te'], PT_FILLERS, PT_AGENT_VERBS),
        PT_GIVES_NOUN,
      ],
    },
    energyEntry(),
    { rule: 'releasePlatitude', check: REGISTER_RULES.releasePlatitude, patterns: [PT_RELEASE_PLATITUDE] },
    { rule: 'nominalisedAct', check: REGISTER_RULES.nominalisedAct, patterns: [PT_NOMINALISED] },
  ],
}
