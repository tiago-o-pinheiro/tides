import type { Models } from '@tides/models'

export interface FlagGroup {
  key: string
  title: string
  envs: readonly string[]
}

export const FLAG_GROUPS: readonly FlagGroup[] = [
  {
    key: 'money',
    title: 'Tides+ and money',
    envs: ['TIDES_PLUS_FREE_WHILE_SMALL', 'TIDES_PLUS_PAYWALL_ENABLED', 'TIDES_PLUS_GLIMPSE_ENABLED', 'TRIAL_DAYS'],
  },
  {
    key: 'ai',
    title: 'AI',
    envs: [
      'AI_PROVIDER',
      'AI_MODEL_STANDARD',
      'AI_MODEL_LIGHT',
      'AI_MODEL_DEEP',
      'AI_MODEL_READING',
      'AI_MODEL_VERIFY',
      'AI_TIMEOUT_MS',
      'MEMORY_BACKFILL_MAX_PER_TICK',
      'OPENAI_MODEL',
    ],
  },
  { key: 'features', title: 'Features', envs: ['AWARENESS_ENABLED', 'QUESTIONS_ENABLED', 'DAILY_READING', 'ENTRY_LABELS', 'ENTRY_REPLY', 'ENTRY_REPLY_ANSWER'] },
  {
    key: 'access',
    title: 'Sign-in and access',
    envs: ['EMAIL_AUTH_ENABLED', 'EMAIL_PROVIDER', 'EMAIL_FROM', 'ADMIN_EMAILS', 'ADMIN_WEB_ORIGIN'],
  },
  { key: 'release', title: 'Release constants', envs: ['LEGAL_DOCUMENTS_VERSION', 'NODE_ENV'] },
]

export const UNGROUPED: FlagGroup = { key: 'ungrouped', title: 'Other settings', envs: [] }

const GROUPED_ENVS = new Set(FLAG_GROUPS.flatMap((group) => group.envs))

export const flagsIn = (group: FlagGroup, flags: readonly Models.AdminFlag[]): Models.AdminFlag[] =>
  group === UNGROUPED
    ? flags.filter((flag) => !GROUPED_ENVS.has(flag.env))
    : group.envs.flatMap((env) => flags.filter((flag) => flag.env === env))
