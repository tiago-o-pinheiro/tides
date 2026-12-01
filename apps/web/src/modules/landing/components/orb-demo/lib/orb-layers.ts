import { colors, orbFamilyForWordSlot, orbGeometry } from '@/core/theme'

type OpaqueColor = { readonly rgb: string; readonly alpha: number }

export type OrbLayer = {
  readonly core: string
  readonly glow: OpaqueColor
  readonly halo: OpaqueColor
}

export type OrbGradientStop = {
  readonly offsetPercent: number
  readonly opacity: number
}

const RGBA_PATTERN = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)$/

export const splitRgba = (css: string): OpaqueColor => {
  const match = RGBA_PATTERN.exec(css)
  if (match === null) throw new Error(`splitRgba: not an rgb(a) colour: ${css}`)
  const [, red, green, blue, alpha] = match
  return { rgb: `rgb(${red},${green},${blue})`, alpha: alpha === undefined ? 1 : Number(alpha) }
}

export const ORB_LAYERS: readonly OrbLayer[] = Array.from({ length: 5 }, (_, slot) => {
  const family = colors.orb[orbFamilyForWordSlot(slot)]
  return { core: family.core, glow: splitRgba(family.glow), halo: splitRgba(family.halo) }
})

export const glowStopsFor = (layer: OrbLayer): readonly OrbGradientStop[] =>
  orbGeometry.glow.darkStops.map(([offsetPercent, opacity]) => ({
    offsetPercent,
    opacity: Number((layer.glow.alpha * opacity).toFixed(4)),
  }))
