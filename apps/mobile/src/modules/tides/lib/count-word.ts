import { type TranslationKey } from '@tides/translations'

export const COUNT_WORD_MIN = 2

const AROUND_TOLERANCE = 4
const BAND_50_MIN = 51
const BAND_100_MIN = 105

const EXACT_KEYS: Readonly<Record<number, TranslationKey>> = {
  2: 'notice.gathering.count.2',
  3: 'notice.gathering.count.3',
  4: 'notice.gathering.count.4',
  5: 'notice.gathering.count.5',
  6: 'notice.gathering.count.6',
  7: 'notice.gathering.count.7',
  8: 'notice.gathering.count.8',
  9: 'notice.gathering.count.9',
  10: 'notice.gathering.count.10',
  11: 'notice.gathering.count.11',
  12: 'notice.gathering.count.12',
  13: 'notice.gathering.count.13',
  14: 'notice.gathering.count.14',
  15: 'notice.gathering.count.15',
  16: 'notice.gathering.count.16',
  17: 'notice.gathering.count.17',
  18: 'notice.gathering.count.18',
  19: 'notice.gathering.count.19',
  20: 'notice.gathering.count.20',
}

const AROUND_KEYS: Readonly<Record<number, TranslationKey>> = {
  30: 'notice.gathering.count.around.30',
  40: 'notice.gathering.count.around.40',
  50: 'notice.gathering.count.around.50',
  60: 'notice.gathering.count.around.60',
  70: 'notice.gathering.count.around.70',
  80: 'notice.gathering.count.around.80',
  90: 'notice.gathering.count.around.90',
  100: 'notice.gathering.count.around.100',
}

const AROUND_ANCHORS = [30, 40, 50, 60, 70, 80, 90, 100] as const

const bandKey = (count: number): TranslationKey => {
  if (count >= BAND_100_MIN) return 'notice.gathering.count.band.100'
  if (count >= BAND_50_MIN) return 'notice.gathering.count.band.50'
  return 'notice.gathering.count.band.20'
}

const BAND_KEYS = [
  'notice.gathering.count.band.20',
  'notice.gathering.count.band.50',
  'notice.gathering.count.band.100',
] as const satisfies readonly TranslationKey[]

/** Every key `countWordKey` can return — see `select-gathering.ts`'s own export doc. */
export const ALL_COUNT_WORD_KEYS: readonly TranslationKey[] = [
  ...Object.values(EXACT_KEYS),
  ...Object.values(AROUND_KEYS),
  ...BAND_KEYS,
]

export const countWordKey = (count: number): TranslationKey | null => {
  if (count < COUNT_WORD_MIN) return null

  const exact = EXACT_KEYS[count]
  if (exact !== undefined) return exact

  const anchor = AROUND_ANCHORS.find(
    (candidate) => Math.abs(count - candidate) <= AROUND_TOLERANCE,
  )
  const around = anchor === undefined ? undefined : AROUND_KEYS[anchor]
  if (around !== undefined) return around

  return bandKey(count)
}
