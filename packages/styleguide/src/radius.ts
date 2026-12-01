export const radius = {
  xs: 2,
  sm: 8,
  md: 10,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const

export type RadiusToken = keyof typeof radius
