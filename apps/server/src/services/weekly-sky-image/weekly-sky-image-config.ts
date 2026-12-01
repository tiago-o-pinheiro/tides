import { adminEmails } from '../auth/config'

export const WEEKLY_SKY_IMAGE_MODES = ['off', 'admins', 'all'] as const
export type WeeklySkyImageMode = (typeof WEEKLY_SKY_IMAGE_MODES)[number]

const DEFAULT_IMAGE_MODEL = 'gpt-image-2'

const isWeeklySkyImageMode = (value: string): value is WeeklySkyImageMode =>
  (WEEKLY_SKY_IMAGE_MODES as readonly string[]).includes(value)

export const weeklySkyImageConfig = {
  mode: (): WeeklySkyImageMode => {
    const raw = process.env.WEEKLY_SKY_IMAGE?.trim().toLowerCase()
    return raw !== undefined && isWeeklySkyImageMode(raw) ? raw : 'off'
  },
  model: (): string => {
    const raw = process.env.AI_MODEL_IMAGE?.trim()
    return raw !== undefined && raw.length > 0 ? raw : DEFAULT_IMAGE_MODEL
  },
  screenEnabled: (): boolean => {
    const raw = process.env.WEEKLY_SKY_IMAGE_SCREEN?.trim().toLowerCase()
    return !(raw === 'off' || raw === '0' || raw === 'false' || raw === 'no')
  },
  imageApiKey: (): string | null => {
    const raw = process.env.OPENAI_API_KEY
    return raw !== undefined && raw.length > 0 ? raw : null
  },
}

export const weeklySkyImageReaches = (
  mode: WeeklySkyImageMode,
  email: string | null | undefined,
): boolean => {
  if (mode === 'all') return true
  if (mode === 'off') return false
  return typeof email === 'string' && adminEmails().has(email.trim().toLowerCase())
}
