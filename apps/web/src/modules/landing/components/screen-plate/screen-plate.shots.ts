import type { Locale } from '@/core/locale'

export const SHOTS_RELEASE = '2026-11'

export type ScreenName = 'reading' | 'write' | 'reply' | 'journal' | 'echoes'

export const SCREEN_SHOTS: Record<ScreenName, { width: 782; height: number }> = {
  reading: { width: 782, height: 1600 },
  write: { width: 782, height: 1600 },
  reply: { width: 782, height: 1505 },
  journal: { width: 782, height: 1600 },
  echoes: { width: 782, height: 1600 },
}

export const shotPath = (locale: Locale, name: ScreenName): string =>
  `/shots/${SHOTS_RELEASE}/${locale}/${name}.webp`

export const halfShotPath = (locale: Locale, name: ScreenName): string =>
  `/shots/${SHOTS_RELEASE}/${locale}/${name}-391.webp`
