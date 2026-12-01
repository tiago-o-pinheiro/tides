import { isFullNatalChart, type NatalChart } from '@tides/astro'

export const resolveCopyTier = (chart: NatalChart | null): 'full' | null =>
  isFullNatalChart(chart) ? 'full' : null
