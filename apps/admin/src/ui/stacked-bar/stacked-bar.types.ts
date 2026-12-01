import type { Tone } from '../../tones'

export interface StackSeries {
  key: string
  label: string
  tone: Tone
}

export interface StackRow {
  key: string
  label: string
  values: Readonly<Record<string, number | null>>
  topLabel?: string
}
