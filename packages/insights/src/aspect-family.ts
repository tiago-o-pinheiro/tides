import type { AspectFamily, AspectType } from './types'

export const aspectFamilyOf = (aspect: AspectType): AspectFamily => {
  switch (aspect) {
    case 'conjunction':
    case 'opposition':
      return 'axis'
    case 'square':
      return 'tension'
    case 'sextile':
    case 'trine':
      return 'flow'
  }
}
