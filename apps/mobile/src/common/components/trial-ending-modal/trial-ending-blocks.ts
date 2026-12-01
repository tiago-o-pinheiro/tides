import { type TranslationKey } from '@tides/translations'

export type TrialEndingBlockRole = 'fact' | 'stays' | 'plus'

// A fixed-length tuple, not an array: dropping the `stays` block — the one that
// states what the free tier keeps forever — is a typecheck failure rather than
// a quiet edit.
export const TRIAL_ENDING_BLOCKS = [
  { id: 'today.trial-ending.fact', role: 'fact' },
  { id: 'today.trial-ending.stays', role: 'stays' },
  { id: 'today.trial-ending.plus', role: 'plus' },
] as const satisfies readonly [
  { id: TranslationKey; role: 'fact' },
  { id: TranslationKey; role: 'stays' },
  { id: TranslationKey; role: 'plus' },
]

export const TRIAL_ENDING_BAND_BLOCK_ID: TranslationKey = 'today.trial-ending.stays'

export const roleOfTrialEndingBlock = new Map<string, TrialEndingBlockRole>(
  TRIAL_ENDING_BLOCKS.map((block) => [block.id, block.role]),
)
