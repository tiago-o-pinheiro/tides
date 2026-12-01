import { SvgWidget } from 'react-native-android-widget'
import { buildMoonSvg } from '../../svg/build-moon-svg'
import type { WidgetMoon } from '../../resolve-widget-content'

export type SkyWidgetMoonInset = { left: number; top: number }

const FLUSH_TO_PLATE: SkyWidgetMoonInset = { left: 0, top: 0 }

type SkyWidgetMoonProps = {
  moon: WidgetMoon
  moonSize: number
  glowMoodIdx: number | null
  southern: boolean
  inset?: SkyWidgetMoonInset
}

/**
 * The canvas is the glyph plus one plate inset on every side and the overhang is
 * negative-margined back out, unconditionally — the halo reaches exactly that far,
 * and a canvas that resized with the mood glow moved the glyph the moment a user
 * checked in.
 *
 * `inset` is how far the disc sits from its parent's leading edges, and it
 * arrives here as a margin instead of staying on the parent as padding because
 * an Android ViewGroup clips its children to its padding rect — the overhang
 * equals the inset, so a padded parent would cut the halo flush with the disc's
 * own limb. The plate's rounded edge is the only boundary the halo may meet.
 */
export const SkyWidgetMoon = ({
  moon,
  moonSize,
  glowMoodIdx,
  southern,
  inset = FLUSH_TO_PLATE,
}: SkyWidgetMoonProps) => {
  const { markup, canvasSize } = buildMoonSvg({ moon, moonSize, glowMoodIdx, southern })
  const overhang = (canvasSize - moonSize) / 2

  return (
    <SvgWidget
      svg={markup}
      style={{
        width: canvasSize,
        height: canvasSize,
        marginLeft: inset.left - overhang,
        marginTop: inset.top - overhang,
        marginRight: -overhang,
        marginBottom: -overhang,
      }}
    />
  )
}
