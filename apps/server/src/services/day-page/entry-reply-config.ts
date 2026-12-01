import { adminEmails } from '../auth/config'

export const ENTRY_REPLY_MODES = ['off', 'admins', 'all'] as const
export type EntryReplyMode = (typeof ENTRY_REPLY_MODES)[number]

const isEntryReplyMode = (value: string): value is EntryReplyMode =>
  (ENTRY_REPLY_MODES as readonly string[]).includes(value)

export const entryReplyConfig = {
  mode: (): EntryReplyMode => {
    const raw = process.env.ENTRY_REPLY?.trim().toLowerCase()
    return raw !== undefined && isEntryReplyMode(raw) ? raw : 'off'
  },
}

export const entryReplyReaches = (
  mode: EntryReplyMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
