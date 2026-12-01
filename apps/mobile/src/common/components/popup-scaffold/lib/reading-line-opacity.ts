import { sizes } from '@tides/styleguide'

const {
  bandLinesTop: DEFAULT_BAND_LINES_TOP,
  bandLinesBottom: DEFAULT_BAND_LINES_BOTTOM,
  gateLines,
  edgeExponent,
} = sizes.readingFade

type ReadingLineOpacityArgs = {
  lineTop: number
  lineHeight: number
  bandLineHeight: number
  bodyOffsetY: number
  scrollY: number
  viewport: number
  content: number
  gate: number
  bandLinesTop?: number
  bandLinesBottom?: number
}

const clampUnit = (value: number): number => {
  'worklet'
  if (value < 0) return 0
  if (value > 1) return 1
  return value
}

export const readingLineOpacity = ({
  lineTop,
  lineHeight,
  bandLineHeight,
  bodyOffsetY,
  scrollY,
  viewport,
  content,
  gate,
  bandLinesTop = DEFAULT_BAND_LINES_TOP,
  bandLinesBottom = DEFAULT_BAND_LINES_BOTTOM,
}: ReadingLineOpacityArgs): number => {
  'worklet'
  if (gate <= 0 || bandLineHeight <= 0 || viewport <= 0) return 1

  const lineCenterY = bodyOffsetY + lineTop + lineHeight / 2
  const gateRamp = gateLines * bandLineHeight
  const topGate = gate * clampUnit(scrollY / gateRamp)
  const bottomGate =
    gate * clampUnit((content - scrollY - viewport) / gateRamp)

  const topFalloff =
    clampUnit((lineCenterY - scrollY) / (bandLinesTop * bandLineHeight)) **
    edgeExponent
  const bottomFalloff =
    clampUnit(
      (scrollY + viewport - lineCenterY) / (bandLinesBottom * bandLineHeight),
    ) ** edgeExponent

  return (
    (1 - topGate * (1 - topFalloff)) * (1 - bottomGate * (1 - bottomFalloff))
  )
}
