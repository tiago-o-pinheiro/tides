import Svg, { Circle, Line, Path } from 'react-native-svg'
import { useTheme } from '../../theme'
export type WeatherGlyphKey =
  | 'weather.clear'
  | 'weather.partly-cloudy'
  | 'weather.cloudy'
  | 'weather.fog'
  | 'weather.rain'
  | 'weather.snow'
  | 'weather.storm'


type WeatherGlyphProps = {
  glyphKey: WeatherGlyphKey
  size?: number
  color?: string
}

const STROKE_WIDTH = 1.5
const VIEWBOX_SIZE = 24

export const WeatherGlyph = ({ glyphKey, size = 18, color }: WeatherGlyphProps) => {
  const { colors } = useTheme()
  const stroke = color ?? colors.text.tertiary

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      fill="none"
    >
      {renderGlyph(glyphKey, stroke)}
    </Svg>
  )
}

const renderGlyph = (key: WeatherGlyphKey, stroke: string) => {
  const props = {
    stroke,
    strokeWidth: STROKE_WIDTH,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  }

  switch (key) {
    case 'weather.clear':
      return (
        <>
          <Circle cx={12} cy={12} r={4} {...props} />
          <Line x1={12} y1={3} x2={12} y2={5.5} {...props} />
          <Line x1={12} y1={18.5} x2={12} y2={21} {...props} />
          <Line x1={3} y1={12} x2={5.5} y2={12} {...props} />
          <Line x1={18.5} y1={12} x2={21} y2={12} {...props} />
          <Line x1={5.6} y1={5.6} x2={7.4} y2={7.4} {...props} />
          <Line x1={16.6} y1={16.6} x2={18.4} y2={18.4} {...props} />
          <Line x1={5.6} y1={18.4} x2={7.4} y2={16.6} {...props} />
          <Line x1={16.6} y1={7.4} x2={18.4} y2={5.6} {...props} />
        </>
      )
    case 'weather.partly-cloudy':
      return (
        <>
          <Circle cx={9} cy={9} r={3} {...props} />
          <Line x1={9} y1={3} x2={9} y2={4.5} {...props} />
          <Line x1={3} y1={9} x2={4.5} y2={9} {...props} />
          <Line x1={4.4} y1={4.4} x2={5.5} y2={5.5} {...props} />
          <Line x1={13.5} y1={4.4} x2={12.4} y2={5.5} {...props} />
          <Path
            d="M8 18 Q5.5 18 5.5 15.5 Q5.5 13 8 13 Q9 11 11.5 11 Q14 11 14.5 13 Q17.5 13 17.5 15.5 Q17.5 18 15 18 Z"
            {...props}
          />
        </>
      )
    case 'weather.cloudy':
      return (
        <Path
          d="M7 17 Q4 17 4 14 Q4 11 7 11 Q8 8.5 11 8.5 Q14 8.5 15 11 Q19 11 19 14 Q19 17 16 17 Z"
          {...props}
        />
      )
    case 'weather.fog':
      return (
        <>
          <Line x1={4} y1={8} x2={20} y2={8} {...props} />
          <Line x1={3} y1={12} x2={21} y2={12} {...props} />
          <Line x1={5} y1={16} x2={19} y2={16} {...props} />
          <Line x1={4} y1={20} x2={16} y2={20} {...props} />
        </>
      )
    case 'weather.rain':
      return (
        <>
          <Path
            d="M6 13 Q3.5 13 3.5 10.5 Q3.5 8 6 8 Q7 6 9.5 6 Q12 6 13 8 Q16.5 8 16.5 10.5 Q16.5 13 14 13 Z"
            {...props}
          />
          <Line x1={7} y1={16} x2={6} y2={19} {...props} />
          <Line x1={11} y1={16} x2={10} y2={19} {...props} />
          <Line x1={15} y1={16} x2={14} y2={19} {...props} />
        </>
      )
    case 'weather.snow':
      return (
        <>
          <Path
            d="M6 13 Q3.5 13 3.5 10.5 Q3.5 8 6 8 Q7 6 9.5 6 Q12 6 13 8 Q16.5 8 16.5 10.5 Q16.5 13 14 13 Z"
            {...props}
          />
          <Line x1={6} y1={16} x2={8} y2={19} {...props} />
          <Line x1={6} y1={19} x2={8} y2={16} {...props} />
          <Line x1={11} y1={16} x2={13} y2={19} {...props} />
          <Line x1={11} y1={19} x2={13} y2={16} {...props} />
          <Line x1={16} y1={16} x2={18} y2={19} {...props} />
          <Line x1={16} y1={19} x2={18} y2={16} {...props} />
        </>
      )
    case 'weather.storm':
      return (
        <>
          <Path
            d="M6 12 Q3.5 12 3.5 9.5 Q3.5 7 6 7 Q7 5 9.5 5 Q12 5 13 7 Q16.5 7 16.5 9.5 Q16.5 12 14 12 Z"
            {...props}
          />
          <Path d="M11 14 L8 18 L11 18 L9 22" {...props} />
        </>
      )
    default:
      return null
  }
}
