import { Models } from '@tides/models'

export const MEMORY_MOOD_SIGNALS: readonly string[] = [
  'heavy-but-settling',
  'heavy-and-holding',
  'heavy-and-rising',
  'restless-with-nowhere-to-go',
  'restless-and-reaching',
  'tender-and-open',
  'tender-and-guarded',
  'steady-and-quiet',
  'steady-but-thinned',
  'bright-and-carried',
  'bright-but-braced',
  'angry-and-contained',
  'numb-or-far',
  'relieved-after-effort',
]

export const MEMORY_THEMES: readonly string[] = Models.MEMORY_THEMES

export const MEMORY_KEYWORDS_MAX = 5
export const MEMORY_THEMES_MAX = 3
export const MEMORY_TERM_MAX_LENGTH = 40
export const MEMORY_THREAD_LABEL_MAX_LENGTH = 120
export const MEMORY_THREAD_FEELING_MAX_LENGTH = 40

export const MEMORY_PEOPLE_MAX = 4
export const MEMORY_PLACES_MAX = 3
export const MEMORY_NAME_MAX_LENGTH = 40
export const MEMORY_MENTION_MAX_LENGTH = 60
