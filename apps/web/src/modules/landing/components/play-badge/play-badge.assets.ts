import type { Locale } from '@/core/locale'

export type PlayBadgeAsset = {
  source: string
  alt: string
  canvasWidth: number
  canvasHeight: number
  pillHeight: number
}

const CANVAS_WIDTH = 646
const CANVAS_HEIGHT = 250

export const PLAY_BADGE_BY_LOCALE: Record<Locale, PlayBadgeAsset> = {
  en: {
    source: '/badges/google-play-en.png',
    alt: 'Get it on Google Play',
    canvasWidth: CANVAS_WIDTH,
    canvasHeight: CANVAS_HEIGHT,
    pillHeight: 168,
  },
  es: {
    source: '/badges/google-play-es.png',
    alt: 'Disponible en Google Play',
    canvasWidth: CANVAS_WIDTH,
    canvasHeight: CANVAS_HEIGHT,
    pillHeight: 190,
  },
  'pt-br': {
    source: '/badges/google-play-pt-br.png',
    alt: 'Disponível no Google Play',
    canvasWidth: CANVAS_WIDTH,
    canvasHeight: CANVAS_HEIGHT,
    pillHeight: 190,
  },
}

export const canvasScaleFor = (asset: PlayBadgeAsset): number =>
  asset.canvasHeight / asset.pillHeight
