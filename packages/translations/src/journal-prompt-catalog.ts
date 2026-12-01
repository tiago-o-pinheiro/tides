import { type TranslationKey } from './translation.types'

export const JOURNAL_PROMPT_FAMILIES = ['body', 'surroundings', 'naming', 'memory', 'contact'] as const
export type JournalPromptFamily = (typeof JOURNAL_PROMPT_FAMILIES)[number]

export const JOURNAL_PROMPT_REQUIREMENTS = [
  'none',
  'rain',
  'daylight:shortening',
  'daylight:lengthening',
] as const
export type JournalPromptRequirement = (typeof JOURNAL_PROMPT_REQUIREMENTS)[number]

export type JournalPrompt = {
  id: string
  family: JournalPromptFamily
  lowIntensitySafe: boolean
  requires: JournalPromptRequirement
  key: TranslationKey
}

export const JOURNAL_PROMPTS: readonly JournalPrompt[] = [
  { id: 'body-01', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-01' },
  { id: 'body-02', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-02' },
  { id: 'body-03', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-03' },
  { id: 'body-04', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-04' },
  { id: 'body-05', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-05' },
  { id: 'body-06', family: 'body', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.body-06' },
  { id: 'body-07', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-07' },
  { id: 'body-08', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-08' },
  { id: 'body-09', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-09' },
  { id: 'body-10', family: 'body', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.body-10' },
  { id: 'body-11', family: 'body', lowIntensitySafe: true, requires: 'rain', key: 'entry.prompt.body-11' },
  { id: 'body-12', family: 'body', lowIntensitySafe: true, requires: 'daylight:shortening', key: 'entry.prompt.body-12' },
  { id: 'body-13', family: 'body', lowIntensitySafe: true, requires: 'daylight:lengthening', key: 'entry.prompt.body-13' },
  { id: 'surroundings-01', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-01' },
  { id: 'surroundings-02', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-02' },
  { id: 'surroundings-03', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-03' },
  { id: 'surroundings-04', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-04' },
  { id: 'surroundings-05', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-05' },
  { id: 'surroundings-06', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-06' },
  { id: 'surroundings-07', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-07' },
  { id: 'surroundings-08', family: 'surroundings', lowIntensitySafe: true, requires: 'none', key: 'entry.prompt.surroundings-08' },
  { id: 'surroundings-09', family: 'surroundings', lowIntensitySafe: true, requires: 'rain', key: 'entry.prompt.surroundings-09' },
  { id: 'surroundings-10', family: 'surroundings', lowIntensitySafe: true, requires: 'rain', key: 'entry.prompt.surroundings-10' },
  { id: 'surroundings-11', family: 'surroundings', lowIntensitySafe: true, requires: 'daylight:shortening', key: 'entry.prompt.surroundings-11' },
  { id: 'surroundings-12', family: 'surroundings', lowIntensitySafe: true, requires: 'daylight:lengthening', key: 'entry.prompt.surroundings-12' },
  { id: 'naming-01', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-01' },
  { id: 'naming-02', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-02' },
  { id: 'naming-03', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-03' },
  { id: 'naming-04', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-04' },
  { id: 'naming-05', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-05' },
  { id: 'naming-06', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-06' },
  { id: 'naming-07', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-07' },
  { id: 'naming-08', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-08' },
  { id: 'naming-09', family: 'naming', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.naming-09' },
  { id: 'naming-10', family: 'naming', lowIntensitySafe: false, requires: 'rain', key: 'entry.prompt.naming-10' },
  { id: 'naming-11', family: 'naming', lowIntensitySafe: false, requires: 'daylight:shortening', key: 'entry.prompt.naming-11' },
  { id: 'naming-12', family: 'naming', lowIntensitySafe: false, requires: 'daylight:lengthening', key: 'entry.prompt.naming-12' },
  { id: 'memory-01', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-01' },
  { id: 'memory-02', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-02' },
  { id: 'memory-03', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-03' },
  { id: 'memory-04', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-04' },
  { id: 'memory-05', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-05' },
  { id: 'memory-06', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-06' },
  { id: 'memory-07', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-07' },
  { id: 'memory-08', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-08' },
  { id: 'memory-09', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-09' },
  { id: 'memory-10', family: 'memory', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.memory-10' },
  { id: 'memory-11', family: 'memory', lowIntensitySafe: false, requires: 'daylight:shortening', key: 'entry.prompt.memory-11' },
  { id: 'memory-12', family: 'memory', lowIntensitySafe: false, requires: 'daylight:lengthening', key: 'entry.prompt.memory-12' },
  { id: 'contact-01', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-01' },
  { id: 'contact-02', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-02' },
  { id: 'contact-03', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-03' },
  { id: 'contact-04', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-04' },
  { id: 'contact-05', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-05' },
  { id: 'contact-06', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-06' },
  { id: 'contact-07', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-07' },
  { id: 'contact-08', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-08' },
  { id: 'contact-09', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-09' },
  { id: 'contact-10', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-10' },
  { id: 'contact-11', family: 'contact', lowIntensitySafe: false, requires: 'none', key: 'entry.prompt.contact-11' },
]
