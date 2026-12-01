import type { ImageBand, ImageCell, ImageCellKey, ImageWord } from './image-cell.types'

const DAY_START_HOUR = 6
const AFTERNOON_START_HOUR = 14
const NIGHT_START_HOUR = 21

const WORD_BY_COLOR_IDX: Readonly<Record<number, ImageWord>> = {
  4: 'radiante',
  3: 'agusto',
  2: 'bien',
  0: 'inquieto',
  1: 'triste',
}

export const bandOfHour = (hour: number): ImageBand => {
  if (!Number.isInteger(hour) || hour < 0 || hour > 23) return 'noche'
  if (hour >= NIGHT_START_HOUR) return 'noche'
  if (hour >= AFTERNOON_START_HOUR) return 'tarde'
  if (hour >= DAY_START_HOUR) return 'dia'
  return 'noche'
}

const isHourOfDay = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 23

export const captureHourOf = (iso: string, captureLocalHour?: number | null): number | null => {
  if (isHourOfDay(captureLocalHour)) return captureLocalHour
  const hour = new Date(iso).getHours()
  return Number.isNaN(hour) ? null : hour
}

export const pickImageCell = ({
  hour,
  colorIdx,
}: {
  hour: number
  colorIdx: number | null
}): ImageCell => ({
  band: bandOfHour(hour),
  word: (colorIdx === null ? undefined : WORD_BY_COLOR_IDX[colorIdx]) ?? 'sinpalabra',
})

export const cellKey = (cell: ImageCell): ImageCellKey => `${cell.band}/${cell.word}`

export const barStyleOverBand = (band: ImageBand): 'dark-content' | 'light-content' =>
  band === 'noche' ? 'light-content' : 'dark-content'
