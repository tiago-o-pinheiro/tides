import { StatTile, type StatTileProps } from '../stat-tile'

export const PlateStat = (props: Omit<StatTileProps, 'variant'>) => (
  <StatTile {...props} variant="plate" />
)
