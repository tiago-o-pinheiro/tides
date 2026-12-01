export const safeRadialRadius = (radius: number): number =>
  Math.max(Number.isFinite(radius) ? radius : 0, 0.01)
