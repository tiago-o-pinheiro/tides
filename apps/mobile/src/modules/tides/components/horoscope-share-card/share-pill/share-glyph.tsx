import Svg, { Path } from 'react-native-svg'

type ShareGlyphProps = {
  size: number
  color: string
}

const STROKE_WIDTH = 1.25
const VIEWBOX_SIZE = 24

const ARROW_PATH = 'M12 3.12V14.16 M12 3.12 8.04 7.08 M12 3.12l3.96 3.96'
const TRAY_PATH =
  'M5.28 11.28v7.68a1.92 1.92 0 0 0 1.92 1.92h9.6a1.92 1.92 0 0 0 1.92-1.92v-7.68'

export const ShareGlyph = ({ size, color }: ShareGlyphProps) => (
  <Svg width={size} height={size} viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`} fill="none">
    <Path
      d={ARROW_PATH}
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d={TRAY_PATH}
      stroke={color}
      strokeWidth={STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
)
