import type { ImageRequireSource } from 'react-native'

export const ASTRO_ART_KEYS = [
  'cielo',
  'natal',
  'oferta',
  'cielo-semana-1',
  'cielo-semana-2',
  'cielo-semana-3',
  'cielo-semana-4',
] as const

export type AstroArtKey = (typeof ASTRO_ART_KEYS)[number]

export const ASTRO_ART_BAR_STYLE: Record<AstroArtKey, 'light-content' | 'dark-content'> = {
  cielo: 'light-content',
  natal: 'dark-content',
  oferta: 'light-content',
  'cielo-semana-1': 'light-content',
  'cielo-semana-2': 'light-content',
  'cielo-semana-3': 'light-content',
  'cielo-semana-4': 'light-content',
}

export type AstroArtSet = {
  available: boolean
  sources: Readonly<Record<AstroArtKey, ImageRequireSource | null>>
}
