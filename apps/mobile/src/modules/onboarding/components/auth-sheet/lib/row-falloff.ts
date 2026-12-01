import { sizes } from '@tides/styleguide'
import { readingLineOpacity } from '../../../../../common/components/popup-scaffold/lib/reading-line-opacity'

const SCROLL_EPSILON = 1
const BAND = sizes.readingFade.sheet

type RowFalloffArgs = {
  rowTop: number
  rowHeight: number
  bandLineHeight: number
  scrollY: number
  viewport: number
  content: number
}

export const rowFalloffOpacity = ({
  rowTop,
  rowHeight,
  bandLineHeight,
  scrollY,
  viewport,
  content,
}: RowFalloffArgs): number => {
  'worklet'
  const gate = content > viewport + SCROLL_EPSILON ? 1 : 0
  return readingLineOpacity({
    lineTop: rowTop,
    lineHeight: rowHeight,
    bandLineHeight,
    bodyOffsetY: 0,
    scrollY,
    viewport,
    content,
    gate,
    bandLinesTop: BAND.bandLinesTop,
    bandLinesBottom: BAND.bandLinesBottom,
  })
}
