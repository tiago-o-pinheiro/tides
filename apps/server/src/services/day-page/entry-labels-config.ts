import { adminEmails } from '../auth/config'

export const ENTRY_LABELS_MODES = ['off', 'admins', 'all'] as const
export type EntryLabelsMode = (typeof ENTRY_LABELS_MODES)[number]

const isEntryLabelsMode = (value: string): value is EntryLabelsMode =>
  (ENTRY_LABELS_MODES as readonly string[]).includes(value)

export const entryLabelsConfig = {
  mode: (): EntryLabelsMode => {
    const raw = process.env.ENTRY_LABELS?.trim().toLowerCase()
    return raw !== undefined && isEntryLabelsMode(raw) ? raw : 'off'
  },
}

export const entryLabelsReaches = (
  mode: EntryLabelsMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
