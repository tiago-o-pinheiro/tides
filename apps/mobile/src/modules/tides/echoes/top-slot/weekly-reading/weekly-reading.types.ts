import type { ConstellationKey } from '../../../lib/constellation-figures'

export type WeeklyReadingProps = {
  eyebrow: string
  title: string
  body: string
  weekRange: string
  weekStartIso: string | null
  weekEndIso: string | null
  constellationSign: ConstellationKey
  dateLine: string | null
  a11yLabel: string
  a11yHintOpen: string
  reduceMotion: boolean
}
