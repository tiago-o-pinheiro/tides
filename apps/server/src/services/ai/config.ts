import { AI_PROVIDERS, isAiProviderName, type AiProviderName } from './providers/registry'

export type AiModels = {
  light: string | null
  standard: string | null
  deep: string | null
  reading: string | null
  reply: string | null
  verify: string | null
}

export type AiSettings = {
  provider: AiProviderName | null
  baseUrl: string | null
  apiKey: string | null
  models: AiModels
  timeoutMs: number
  moderationApiKey: string | null
}

const DEFAULT_PROVIDER: AiProviderName = 'openai'
const DEFAULT_TIMEOUT_MS = 8000

const readEnv = (key: string): string | null => {
  const value = process.env[key]
  return value && value.length > 0 ? value : null
}

const resolveProvider = (): AiProviderName | null => {
  const requested = readEnv('AI_PROVIDER') ?? DEFAULT_PROVIDER
  return isAiProviderName(requested) ? requested : null
}

const resolveModels = (provider: AiProviderName | null): AiModels => {
  const isOpenAi = provider === 'openai'
  const providerDefault = provider === null ? null : (AI_PROVIDERS[provider].defaultModel ?? null)
  const standard =
    readEnv('AI_MODEL_STANDARD') ?? (isOpenAi ? readEnv('OPENAI_MODEL') : null) ?? providerDefault
  const light = readEnv('AI_MODEL_LIGHT') ?? standard
  return {
    light,
    standard,
    deep: readEnv('AI_MODEL_DEEP') ?? (isOpenAi ? readEnv('OPENAI_MODEL_PREMIUM') : null) ?? standard,
    reading: readEnv('AI_MODEL_READING') ?? standard,
    reply: readEnv('AI_MODEL_REPLY') ?? standard,
    verify: readEnv('AI_MODEL_VERIFY') ?? light,
  }
}

const resolveTimeoutMs = (): number => {
  const raw = process.env['AI_TIMEOUT_MS']
  const parsed = raw ? Number.parseInt(raw, 10) : Number.NaN
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_TIMEOUT_MS
}

export const aiSettings = (): AiSettings => {
  const provider = resolveProvider()
  const entry = provider === null ? null : AI_PROVIDERS[provider]
  return {
    provider,
    baseUrl: entry?.baseUrl ?? null,
    apiKey: entry ? readEnv(entry.keyEnv) : null,
    models: resolveModels(provider),
    timeoutMs: resolveTimeoutMs(),
    moderationApiKey: readEnv('OPENAI_API_KEY'),
  }
}
