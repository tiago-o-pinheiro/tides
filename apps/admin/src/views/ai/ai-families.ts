import type { Models } from '@tides/models'
import type { Tone } from '../../tones'

export const OTHER_FAMILY = 'other'

export type FamilyKey = Models.AdminAiFamily | typeof OTHER_FAMILY

export interface AiFamily {
  key: FamilyKey
  label: string
  tone: Tone
}

export const AI_FAMILIES: readonly AiFamily[] = [
  { key: 'daily-insight', label: 'Daily insight', tone: 'data-1' },
  { key: 'memory', label: 'Memory', tone: 'data-5' },
  { key: 'weekly-reflection', label: 'Weekly reflection', tone: 'data-3' },
  { key: 'weekly-horoscope', label: 'Weekly horoscope', tone: 'data-2' },
  { key: 'natal-story', label: 'Natal story', tone: 'data-4' },
  { key: 'reply', label: 'Reply', tone: 'neutral' },
]

const OTHER: AiFamily = { key: OTHER_FAMILY, label: 'Other', tone: 'neutral' }

export const familyOf = (row: Models.AdminAiUsageRow): FamilyKey => row.family ?? OTHER_FAMILY

export const familiesIn = (rows: readonly Models.AdminAiUsageRow[]): readonly AiFamily[] =>
  rows.some((row) => row.family === null) ? [...AI_FAMILIES, OTHER] : AI_FAMILIES

const MODEL_TONES: Readonly<Record<string, Tone>> = { 'gpt-4.1-mini': 'data-1', 'gpt-4.1': 'data-2' }
const SPARE_MODEL_TONES: readonly Tone[] = ['data-3', 'data-5', 'data-4']

export const modelSeries = (models: readonly string[]): Array<{ key: string; label: string; tone: Tone }> => {
  const known = models.filter((model) => MODEL_TONES[model] !== undefined)
  const others = models.filter((model) => MODEL_TONES[model] === undefined).sort()
  return [
    ...Object.keys(MODEL_TONES)
      .filter((model) => known.includes(model))
      .map((model) => ({ key: model, label: model, tone: MODEL_TONES[model] ?? 'neutral' })),
    ...others.map((model, index) => ({
      key: model,
      label: model,
      tone: SPARE_MODEL_TONES[index % SPARE_MODEL_TONES.length] ?? 'neutral',
    })),
  ]
}
