import { adminEmails } from '../auth/config'

export const DREAM_MEMORY_MODES = ['off', 'admins', 'all'] as const
export type DreamMemoryMode = (typeof DREAM_MEMORY_MODES)[number]

const isDreamMemoryMode = (value: string): value is DreamMemoryMode =>
  (DREAM_MEMORY_MODES as readonly string[]).includes(value)

export const dreamMemoryConfig = {
  mode: (): DreamMemoryMode => {
    const raw = process.env.DREAM_MEMORY?.trim().toLowerCase()
    return raw !== undefined && isDreamMemoryMode(raw) ? raw : 'off'
  },
}

export const dreamMemoryReaches = (
  mode: DreamMemoryMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
