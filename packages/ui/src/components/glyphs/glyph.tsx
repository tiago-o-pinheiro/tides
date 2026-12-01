import Svg, { Circle, Line, Path, Polygon } from 'react-native-svg'
import { useTheme } from '../../theme'


export type PlanetGlyph =
  | 'sun'
  | 'moon'
  | 'mercury'
  | 'venus'
  | 'mars'
  | 'jupiter'
  | 'saturn'
  | 'uranus'
  | 'neptune'
  | 'pluto'

export type SignGlyph =
  | 'aries'
  | 'taurus'
  | 'gemini'
  | 'cancer'
  | 'leo'
  | 'virgo'
  | 'libra'
  | 'scorpio'
  | 'sagittarius'
  | 'capricorn'
  | 'aquarius'
  | 'pisces'

export type AspectGlyph =
  | 'conjunction'
  | 'opposition'
  | 'trine'
  | 'square'
  | 'sextile'

export type RetrogradeGlyph = 'retrograde'

export type GlyphName = PlanetGlyph | SignGlyph | AspectGlyph | RetrogradeGlyph

type GlyphProps = {
  name: GlyphName
  size?: number
  color?: string
}

const STROKE_WIDTH = 1.25
const VIEWBOX_SIZE = 24

export const Glyph = ({ name, size = 18, color }: GlyphProps) => {
  const { colors } = useTheme()
  const stroke = color ?? colors.text.secondary

  return (
    <Svg
      width={size}
      height={size}
      viewBox={`0 0 ${VIEWBOX_SIZE} ${VIEWBOX_SIZE}`}
      fill="none"
    >
      {renderGlyph(name, stroke)}
    </Svg>
  )
}

const renderGlyph = (name: GlyphName, stroke: string) => {
  const props = {
    stroke,
    strokeWidth: STROKE_WIDTH,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  }

  switch (name) {

    case 'sun':
      return (
        <>
          <Circle cx={12} cy={12} r={6} {...props} />
          <Circle cx={12} cy={12} r={0.9} fill={stroke} stroke="none" />
        </>
      )

    case 'moon':
      return (
        <Path d="M15 5.2 A8 8 0 1 0 15 18.8 A6 6 0 1 1 15 5.2 Z" {...props} />
      )

    case 'mercury':
      return (
        <>
          <Path d="M8.5 3 A3.5 3.5 0 0 0 15.5 3" {...props} />
          <Circle cx={12} cy={10} r={3.2} {...props} />
          <Line x1={12} y1={13.2} x2={12} y2={20} {...props} />
          <Line x1={9} y1={17} x2={15} y2={17} {...props} />
        </>
      )

    case 'venus':
      return (
        <>
          <Circle cx={12} cy={9} r={3.6} {...props} />
          <Line x1={12} y1={12.6} x2={12} y2={20} {...props} />
          <Line x1={9} y1={17} x2={15} y2={17} {...props} />
        </>
      )

    case 'mars':
      return (
        <>
          <Circle cx={10} cy={14} r={4} {...props} />
          <Line x1={12.85} y1={11.15} x2={19} y2={5} {...props} />
          <Line x1={15} y1={5} x2={19} y2={5} {...props} />
          <Line x1={19} y1={5} x2={19} y2={9} {...props} />
        </>
      )

    case 'jupiter':
      return (
        <>
          <Line x1={6} y1={9} x2={18} y2={9} {...props} />
          <Path d="M9 5 Q9 9 9 13 Q9 17 13 17 Q16 17 16 14" {...props} />
        </>
      )

    case 'saturn':
      return (
        <>
          <Line x1={7} y1={5} x2={13} y2={5} {...props} />
          <Line x1={10} y1={4} x2={10} y2={16} {...props} />
          <Path d="M10 16 Q10 19 13 19 Q16 19 16 16" {...props} />
        </>
      )

    case 'uranus':
      return (
        <>
          <Line x1={6} y1={5} x2={6} y2={12} {...props} />
          <Line x1={18} y1={5} x2={18} y2={12} {...props} />
          <Line x1={6} y1={9} x2={18} y2={9} {...props} />
          <Line x1={12} y1={9} x2={12} y2={16} {...props} />
          <Circle cx={12} cy={18} r={1.6} {...props} />
        </>
      )

    case 'neptune':
      return (
        <>
          <Line x1={12} y1={6} x2={12} y2={19} {...props} />
          <Line x1={6} y1={6} x2={6} y2={11} {...props} />
          <Line x1={18} y1={6} x2={18} y2={11} {...props} />
          <Path d="M6 11 Q6 14 12 14 Q18 14 18 11" {...props} />
          <Line x1={9} y1={17} x2={15} y2={17} {...props} />
        </>
      )

    case 'pluto':
      return (
        <>
          <Path d="M7 9 A5 5 0 0 1 17 9" {...props} />
          <Circle cx={12} cy={8} r={1.6} {...props} />
          <Line x1={12} y1={9.6} x2={12} y2={20} {...props} />
          <Line x1={9} y1={17} x2={15} y2={17} {...props} />
        </>
      )


    case 'aries':
      return (
        <Path
          d="M5 14 Q5 7 9 7 Q12 7 12 11 Q12 7 15 7 Q19 7 19 14"
          {...props}
        />
      )

    case 'taurus':
      return (
        <>
          <Circle cx={12} cy={15} r={4} {...props} />
          <Path d="M6 11 Q6 7 9.5 7 Q12 7 12 11" {...props} />
          <Path d="M18 11 Q18 7 14.5 7 Q12 7 12 11" {...props} />
        </>
      )

    case 'gemini':
      return (
        <>
          <Line x1={8} y1={6} x2={8} y2={18} {...props} />
          <Line x1={16} y1={6} x2={16} y2={18} {...props} />
          <Line x1={6} y1={6} x2={18} y2={6} {...props} />
          <Line x1={6} y1={18} x2={18} y2={18} {...props} />
        </>
      )

    case 'cancer':
      return (
        <>
          <Circle cx={9} cy={9} r={1.8} {...props} />
          <Path d="M9 10.8 Q5 11 5 14" {...props} />
          <Circle cx={15} cy={15} r={1.8} {...props} />
          <Path d="M15 13.2 Q19 13 19 10" {...props} />
        </>
      )

    case 'leo':
      return (
        <>
          <Circle cx={9} cy={10} r={3} {...props} />
          <Path
            d="M11.8 11 Q15 13 15 16 Q15 19 18 19 Q20 19 20 17"
            {...props}
          />
        </>
      )

    case 'virgo':
      return (
        <>
          <Line x1={6} y1={6} x2={6} y2={17} {...props} />
          <Line x1={10} y1={6} x2={10} y2={17} {...props} />
          <Line x1={14} y1={6} x2={14} y2={17} {...props} />
          <Line x1={6} y1={6} x2={10} y2={6} {...props} />
          <Line x1={10} y1={6} x2={14} y2={6} {...props} />
          <Path d="M14 17 Q18 17 18 13 Q18 10 15 10" {...props} />
        </>
      )

    case 'libra':
      return (
        <>
          <Line x1={5} y1={17} x2={19} y2={17} {...props} />
          <Path d="M7 13 H10 A4 4 0 1 1 14 13 H17" {...props} />
        </>
      )

    case 'scorpio':
      return (
        <>
          <Line x1={6} y1={6} x2={6} y2={17} {...props} />
          <Line x1={6} y1={6} x2={10} y2={6} {...props} />
          <Line x1={10} y1={6} x2={10} y2={17} {...props} />
          <Line x1={10} y1={6} x2={14} y2={6} {...props} />
          <Line x1={14} y1={6} x2={14} y2={15} {...props} />
          <Line x1={14} y1={15} x2={19} y2={10} {...props} />
          <Line x1={16} y1={10} x2={19} y2={10} {...props} />
          <Line x1={19} y1={10} x2={19} y2={13} {...props} />
        </>
      )

    case 'sagittarius':
      return (
        <>
          <Line x1={5} y1={19} x2={19} y2={5} {...props} />
          <Line x1={14} y1={5} x2={19} y2={5} {...props} />
          <Line x1={19} y1={5} x2={19} y2={10} {...props} />
          <Line x1={9} y1={11} x2={13} y2={15} {...props} />
        </>
      )

    case 'capricorn':
      return (
        <>
          <Line x1={5} y1={6} x2={5} y2={14} {...props} />
          <Line x1={5} y1={14} x2={9} y2={6} {...props} />
          <Line x1={9} y1={6} x2={9} y2={14} {...props} />
          <Path
            d="M9 14 Q13 14 13 17 Q13 19 11 19 Q14 19 14 16 Q14 13 11 13"
            {...props}
          />
        </>
      )

    case 'aquarius':
      return (
        <>
          <Path d="M4 9 L8 7 L12 9 L16 7 L20 9" {...props} />
          <Path d="M4 15 L8 13 L12 15 L16 13 L20 15" {...props} />
        </>
      )

    case 'pisces':
      return (
        <>
          <Path d="M7 5 Q3 12 7 19" {...props} />
          <Path d="M17 5 Q21 12 17 19" {...props} />
          <Line x1={5} y1={12} x2={19} y2={12} {...props} />
        </>
      )


    case 'conjunction':
      return (
        <>
          <Circle cx={11} cy={13} r={3.5} {...props} />
          <Line x1={13.5} y1={10.5} x2={18} y2={6} {...props} />
        </>
      )

    case 'opposition':
      return (
        <>
          <Circle cx={5.5} cy={12} r={1.8} {...props} />
          <Line x1={7.3} y1={12} x2={16.7} y2={12} {...props} />
          <Circle cx={18.5} cy={12} r={1.8} {...props} />
        </>
      )

    case 'trine':
      return (
        <Polygon points="12,5 19,18 5,18" {...props} />
      )

    case 'square':
      return (
        <Polygon points="6,6 18,6 18,18 6,18" {...props} />
      )

    case 'sextile':
      return (
        <>
          <Line x1={12} y1={5} x2={12} y2={19} {...props} />
          <Line x1={5.94} y1={8.5} x2={18.06} y2={15.5} {...props} />
          <Line x1={5.94} y1={15.5} x2={18.06} y2={8.5} {...props} />
        </>
      )

    case 'retrograde':
      return (
        <>
          <Path d="M16 8 A6.2 6.2 0 1 0 9.3 17.4" {...props} />
          <Line x1={9.3} y1={17.4} x2={13.2} y2={16.4} {...props} />
          <Line x1={9.3} y1={17.4} x2={10.1} y2={13.3} {...props} />
        </>
      )

    default:
      return null
  }
}
