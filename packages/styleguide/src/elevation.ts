import type { ThemeScheme } from './palette'

type ElevationLevel = { readonly boxShadow?: string }

type Elevation = {
  readonly card: ElevationLevel
  readonly raised: ElevationLevel
}

const lightElevation = {
  card: { boxShadow: '0 1px 2px rgba(59,49,38,0.05), 0 6px 18px rgba(59,49,38,0.05)' },
  raised: { boxShadow: '0 2px 4px rgba(59,49,38,0.05), 0 12px 28px rgba(59,49,38,0.07)' },
} as const

/** Dark casts nothing: a dark plate separates by its fill and the `surface.edge` lintel. */
export const elevationBy: Readonly<Record<ThemeScheme, Elevation>> = {
  dark: { card: {}, raised: {} },
  light: lightElevation,
}

export type ElevationToken = keyof Elevation
