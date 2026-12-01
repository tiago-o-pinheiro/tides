import { colorTokens } from './theme'

export const TONES = [
  'data-1',
  'data-2',
  'data-3',
  'data-4',
  'data-5',
  'bar-1',
  'bar-2',
  'bar-3',
  'bar-4',
  'mood-bright',
  'mood-at-ease',
  'mood-okay',
  'mood-restless',
  'mood-sad',
  'mood-unclassified',
  'neutral',
  'previous',
] as const

export type Tone = (typeof TONES)[number]

const TONE_TOKENS: Record<Tone, keyof typeof colorTokens> = {
  'data-1': '--data-1',
  'data-2': '--data-2',
  'data-3': '--data-3',
  'data-4': '--data-4',
  'data-5': '--data-5',
  'bar-1': '--bar-1',
  'bar-2': '--bar-2',
  'bar-3': '--bar-3',
  'bar-4': '--bar-4',
  'mood-bright': '--mood-bright',
  'mood-at-ease': '--mood-at-ease',
  'mood-okay': '--mood-okay',
  'mood-restless': '--mood-restless',
  'mood-sad': '--mood-sad',
  'mood-unclassified': '--mood-unclassified',
  neutral: '--neutral-part',
  previous: '--previous-period',
}

export const toneColor = (tone: Tone): string => colorTokens[TONE_TOKENS[tone]]

export const toneClass = (tone: Tone): string => `tone--${tone}`
