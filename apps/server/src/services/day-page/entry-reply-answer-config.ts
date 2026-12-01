import { adminEmails } from '../auth/config'

export const ENTRY_REPLY_ANSWER_MODES = ['off', 'admins', 'all'] as const
export type EntryReplyAnswerMode = (typeof ENTRY_REPLY_ANSWER_MODES)[number]

const isEntryReplyAnswerMode = (value: string): value is EntryReplyAnswerMode =>
  (ENTRY_REPLY_ANSWER_MODES as readonly string[]).includes(value)

export const entryReplyAnswerConfig = {
  mode: (): EntryReplyAnswerMode => {
    const raw = process.env.ENTRY_REPLY_ANSWER?.trim().toLowerCase()
    return raw !== undefined && isEntryReplyAnswerMode(raw) ? raw : 'off'
  },
}

export const entryReplyAnswerReaches = (
  mode: EntryReplyAnswerMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
