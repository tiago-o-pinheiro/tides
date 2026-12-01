import type { Tone } from '../../tones'

export interface LineSeriesEntry {
  key: string
  label: string
  tone: Tone
  dashed?: boolean
}

export interface LinePoint {
  key: string
  label: string
  values: Readonly<Record<string, number | null>>
  marked?: boolean
}
