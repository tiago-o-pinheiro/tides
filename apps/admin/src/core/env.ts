import { environmentOf } from './environment'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

export const env = {
  apiBaseUrl,
  googleClientId: import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID ?? '',
  isConfigured: Boolean(apiBaseUrl),
  environment: environmentOf(apiBaseUrl),
} as const
