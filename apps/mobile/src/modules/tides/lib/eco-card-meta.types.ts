import type { AspectGlyph, PlanetGlyph, SignGlyph } from '@tides/ui'

export type EcoCardMeta = {
  planetGlyph: PlanetGlyph | null
  signGlyph: SignGlyph | null
  label: string
  signName: string | null
  aspectGlyph: AspectGlyph | null
  frameLine: string | null
  dateLine: string | null
  hidden: boolean
}
