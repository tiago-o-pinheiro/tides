export const OUTBOUND_COORD_GRID_DEG = 0.03

const GRID_PRECISION_DIGITS = 6

export const snapToGrid = (degrees: number): number =>
  Number(
    (Math.round(degrees / OUTBOUND_COORD_GRID_DEG) * OUTBOUND_COORD_GRID_DEG).toFixed(
      GRID_PRECISION_DIGITS,
    ),
  )
