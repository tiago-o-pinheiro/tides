import { translate, type SupportedLocale } from '@tides/translations'
import type { TranslationKey } from '@tides/translations'
import { buildMoodLessFallback } from './mood-less-fallback'
import type { AiInsightResult } from './parse-ai-json'

const INTENSITY_BUCKET = ['calm', 'steady', 'restless', 'heavy', 'turbulent'] as const
type IntensityBucket = (typeof INTENSITY_BUCKET)[number]

const intensityToBucket = (intensity: number): IntensityBucket => {
  const idx = Math.max(1, Math.min(5, Math.round(intensity))) - 1
  return INTENSITY_BUCKET[idx] as IntensityBucket
}

const VARIANTS_PER_BUCKET = 3

const pickVariantIndex = (seed: string): number => {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % VARIANTS_PER_BUCKET
}

export type CannedFallbackInput = {
  cadence: 'daily' | 'weekly'
  locale: SupportedLocale
  seed: string
  intensity?: number
  hasMood?: boolean
  moonPhase?: string | null
  weather?: string | null
}

export const buildCannedFallback = (input: CannedFallbackInput): AiInsightResult => {
  const variant = pickVariantIndex(input.seed)
  const moonPhase = input.moonPhase ?? '—'
  const weather = input.weather ?? '—'

  if (input.cadence === 'weekly') {
    const titleKey = `fallback.weekly.title.${variant}` as TranslationKey
    const bodyKey = `fallback.weekly.body.${variant}` as TranslationKey
    return {
      title: translate({ id: titleKey, replace: { moonPhase, weather } }, input.locale),
      body: translate({ id: bodyKey, replace: { moonPhase, weather } }, input.locale),
    }
  }

  if (input.hasMood === false) return buildMoodLessFallback(input.locale)

  const bucket = intensityToBucket(input.intensity ?? 3)
  const titleKey = `fallback.daily.${bucket}.title.${variant}` as TranslationKey
  const bodyKey = `fallback.daily.${bucket}.body.${variant}` as TranslationKey
  return {
    title: translate({ id: titleKey, replace: { moonPhase, weather } }, input.locale),
    body: translate({ id: bodyKey, replace: { moonPhase, weather } }, input.locale),
  }
}
