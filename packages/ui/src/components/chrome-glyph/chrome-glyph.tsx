import type { ReactNode } from 'react'
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg'
import { useTheme } from '../../theme'
import { opticalStroke } from './lib/optical-stroke'

const LEGACY_STROKE_WIDTH = 1.3
const HALF_STROKE = LEGACY_STROKE_WIDTH / 2

const RULE_START_X = 2
const RULE_END_X = 18
const UPPER_RULE_Y = 6
const LOWER_RULE_Y = 14
const UPPER_KNOB_X = 13
const LOWER_KNOB_X = 7
const KNOB_RADIUS = 2.4

const KNOB_OUTER_EDGE = KNOB_RADIUS + HALF_STROKE
const RULE_BREATHING_GAP = 0.6
const RULE_BREAK_FROM_KNOB = KNOB_OUTER_EDGE + RULE_BREATHING_GAP + HALF_STROKE

const LEGACY_GLYPH_NAMES = ['back', 'settings', 'chevron'] as const
const V9_GLYPH_NAMES = [
  'open',
  'close',
  'write',
  'reply',
  'unfold',
  'theme',
  'person',
  'place',
  'thread',
  'letter',
  'trash',
  'key',
  'envelope',
  'calendar',
  'clock',
  'lock',
  'mic',
  'mic-off',
] as const

export type ChromeGlyphName = (typeof LEGACY_GLYPH_NAMES)[number] | (typeof V9_GLYPH_NAMES)[number]
type V9GlyphName = (typeof V9_GLYPH_NAMES)[number]

type ChromeGlyphProps = {
  name: ChromeGlyphName
  size?: number
  color?: string
}

type StrokeProps = {
  stroke: string
  strokeWidth: number
  strokeLinecap: 'round'
  strokeLinejoin: 'round'
  fill: 'none'
}

type DotProps = { fill: string; stroke: 'none' }

const isV9Name = (name: ChromeGlyphName): name is V9GlyphName =>
  V9_GLYPH_NAMES.some((v9Name) => v9Name === name)

const V9_GLYPHS: Record<V9GlyphName, (line: StrokeProps, dot: DotProps) => ReactNode> = {
  open: (line) => (
    <>
      <Path d="M5 12h14" {...line} />
      <Path d="M13.5 6.5L19 12l-5.5 5.5" {...line} />
    </>
  ),
  close: (line) => <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" {...line} />,
  write: (line) => (
    <>
      <Path d="M15.6 4.9a2.05 2.05 0 0 1 2.9 2.9L8.3 18 4.5 19.5 6 15.7z" {...line} />
      <Path d="M13.6 6.9l3.5 3.5" {...line} />
    </>
  ),
  reply: (line) => (
    <>
      <Path d="M9.5 7.5L5 12l4.5 4.5" {...line} />
      <Path d="M5 12h8.5a5.5 5.5 0 0 1 5.5 5.5v1" {...line} />
    </>
  ),
  unfold: (line) => <Path d="M6.5 9.5L12 15l5.5-5.5" {...line} />,
  theme: (line, dot) => (
    <>
      <Path
        d="M4.5 4.5h6.4a1.5 1.5 0 0 1 1.06.44l7.6 7.6a1.5 1.5 0 0 1 0 2.12l-5.1 5.1a1.5 1.5 0 0 1-2.12 0l-7.6-7.6A1.5 1.5 0 0 1 4.5 11.1z"
        {...line}
      />
      <Circle cx={8.5} cy={8.5} r={1.25} {...dot} />
    </>
  ),
  person: (line) => (
    <>
      <Circle cx={12} cy={8.25} r={3.25} {...line} />
      <Path d="M5.5 19.5c.8-3.4 3.4-5.5 6.5-5.5s5.7 2.1 6.5 5.5" {...line} />
    </>
  ),
  place: (line) => (
    <>
      <Path d="M12 20.5s-6-5.6-6-10.5a6 6 0 0 1 12 0c0 4.9-6 10.5-6 10.5z" {...line} />
      <Circle cx={12} cy={10} r={2.1} {...line} />
    </>
  ),
  thread: (line, dot) => (
    <>
      <Path
        d="M5.5 5.5h13A1.5 1.5 0 0 1 20 7v8.5a1.5 1.5 0 0 1-1.5 1.5H11l-4.25 3.25V17H5.5A1.5 1.5 0 0 1 4 15.5V7a1.5 1.5 0 0 1 1.5-1.5z"
        {...line}
      />
      <Circle cx={8.5} cy={11.25} r={1} {...dot} />
      <Circle cx={12} cy={11.25} r={1} {...dot} />
      <Circle cx={15.5} cy={11.25} r={1} {...dot} />
    </>
  ),
  letter: (line) => (
    <>
      <Rect x={5} y={3.5} width={14} height={17} rx={2} {...line} />
      <Path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" {...line} />
    </>
  ),
  trash: (line) => (
    <>
      <Path d="M4.5 7h15" {...line} />
      <Path d="M9.5 7V5.5A1.5 1.5 0 0 1 11 4h2a1.5 1.5 0 0 1 1.5 1.5V7" {...line} />
      <Path d="M6.5 7l.85 11.1A1.5 1.5 0 0 0 8.85 19.5h6.3a1.5 1.5 0 0 0 1.5-1.4L17.5 7" {...line} />
      <Path d="M10 10.5v5.5M14 10.5v5.5" {...line} />
    </>
  ),
  key: (line) => (
    <>
      <Circle cx={8.5} cy={12} r={4} {...line} />
      <Path d="M12.5 12H19.5" {...line} />
      <Path d="M19.5 12v3M16.5 12v2.25" {...line} />
    </>
  ),
  envelope: (line) => (
    <>
      <Rect x={4} y={6} width={16} height={12} rx={2} {...line} />
      <Path d="M4.75 7.5L12 13l7.25-5.5" {...line} />
    </>
  ),
  calendar: (line) => (
    <>
      <Rect x={4} y={5.5} width={16} height={14} rx={2} {...line} />
      <Path d="M4 10h16" {...line} />
      <Path d="M8.5 4v3.5M15.5 4v3.5" {...line} />
    </>
  ),
  clock: (line) => (
    <>
      <Circle cx={12} cy={12} r={8} {...line} />
      <Path d="M12 7.5V12l3 2" {...line} />
    </>
  ),
  lock: (line) => (
    <>
      <Rect x={5.5} y={10.5} width={13} height={9} rx={2} {...line} />
      <Path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" {...line} />
    </>
  ),
  mic: (line) => (
    <>
      <Rect x={9} y={3.5} width={6} height={11} rx={3} {...line} />
      <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" {...line} />
      <Path d="M12 18v2.5" {...line} />
    </>
  ),
  'mic-off': (line) => (
    <>
      <Rect x={9} y={3.5} width={6} height={11} rx={3} {...line} />
      <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" {...line} />
      <Path d="M12 18v2.5" {...line} />
      <Path d="M4.5 4.5l15 15" {...line} />
    </>
  ),
}

export const ChromeGlyph = ({ name, size = 22, color }: ChromeGlyphProps) => {
  const { colors } = useTheme()
  const ink = color ?? colors.text.tertiary
  const common = {
    stroke: ink,
    strokeWidth: LEGACY_STROKE_WIDTH,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none' as const,
  }

  if (isV9Name(name)) {
    const line = { ...common, strokeWidth: opticalStroke(size) }
    const dot = { fill: ink, stroke: 'none' as const }
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {V9_GLYPHS[name](line, dot)}
      </Svg>
    )
  }

  if (name === 'back') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M15 5 L8 12 L15 19" {...common} />
      </Svg>
    )
  }

  if (name === 'chevron') {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path d="M9 5 L16 12 L9 19" {...common} />
      </Svg>
    )
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 20 20" fill="none">
      <Line
        x1={RULE_START_X}
        y1={UPPER_RULE_Y}
        x2={UPPER_KNOB_X - RULE_BREAK_FROM_KNOB}
        y2={UPPER_RULE_Y}
        {...common}
      />
      <Line
        x1={UPPER_KNOB_X + RULE_BREAK_FROM_KNOB}
        y1={UPPER_RULE_Y}
        x2={RULE_END_X}
        y2={UPPER_RULE_Y}
        {...common}
      />
      <Circle cx={UPPER_KNOB_X} cy={UPPER_RULE_Y} r={KNOB_RADIUS} {...common} />
      <Line
        x1={RULE_START_X}
        y1={LOWER_RULE_Y}
        x2={LOWER_KNOB_X - RULE_BREAK_FROM_KNOB}
        y2={LOWER_RULE_Y}
        {...common}
      />
      <Line
        x1={LOWER_KNOB_X + RULE_BREAK_FROM_KNOB}
        y1={LOWER_RULE_Y}
        x2={RULE_END_X}
        y2={LOWER_RULE_Y}
        {...common}
      />
      <Circle cx={LOWER_KNOB_X} cy={LOWER_RULE_Y} r={KNOB_RADIUS} {...common} />
    </Svg>
  )
}
