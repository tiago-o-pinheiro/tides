import type { WindowPhase } from '../../types'

export const windowPhase = (degreeInSign: number): WindowPhase => {
  const normalised = ((degreeInSign % 30) + 30) % 30
  if (normalised < 10) return 'early'
  if (normalised < 20) return 'mid'
  return 'late'
}
