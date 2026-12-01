import { palettes } from '@tides/styleguide'
import type { ImageBand } from '../../../../common/lib/image-cell'

export const signinInkForBand = (band: ImageBand) => {
  if (band === 'noche') {
    const { primary, secondary } = palettes.dark.text
    return { primary, secondary }
  }
  const { primary } = palettes.light.text
  return { primary, secondary: primary }
}
