import type { FastifyBaseLogger } from 'fastify'
import { isAiConfigured } from './ai-client'
import { aiSettings, type AiSettings } from './config'
import { AI_EFFORTS } from './effort'
import { AI_PROVIDERS } from './providers/registry'

export type AiSettingsReport = {
  summary: string
  warnings: string[]
}

export const MODERATION_OFF_WARNING =
  '[ai] OPENAI_API_KEY is not set: self-harm screening is OFF, entries are dispatched unscreened'

const KNOWN_PROVIDERS = Object.keys(AI_PROVIDERS).join(', ')

const unconfiguredReason = (settings: AiSettings): string => {
  if (settings.provider === null) {
    return `AI_PROVIDER names no known provider (${KNOWN_PROVIDERS})`
  }
  const missing = [
    settings.apiKey === null ? AI_PROVIDERS[settings.provider].keyEnv : null,
    settings.models.standard === null ? 'AI_MODEL_STANDARD' : null,
  ].filter((name): name is string => name !== null)
  return `${settings.provider} is missing ${missing.join(' and ')}`
}

export const describeAiSettings = (settings: AiSettings = aiSettings()): AiSettingsReport => {
  const models = AI_EFFORTS.map((effort) => `${effort}=${settings.models[effort] ?? 'none'}`).join(' ')
  const moderation = settings.moderationApiKey === null ? 'OFF' : 'on'
  const warnings: string[] = []
  if (!isAiConfigured(settings)) {
    warnings.push(
      `[ai] AI is not configured: ${unconfiguredReason(settings)}; every AI surface falls back to canned prose`,
    )
  }
  if (settings.moderationApiKey === null) warnings.push(MODERATION_OFF_WARNING)
  return {
    summary: `[ai] provider=${settings.provider ?? 'none'} ${models} moderation=${moderation}`,
    warnings,
  }
}

export const logAiSettings = (log: FastifyBaseLogger, settings: AiSettings = aiSettings()): void => {
  const { summary, warnings } = describeAiSettings(settings)
  log.info({ event: 'ai.settings' }, summary)
  for (const warning of warnings) log.warn({ event: 'ai.settings_warning' }, warning)
}
