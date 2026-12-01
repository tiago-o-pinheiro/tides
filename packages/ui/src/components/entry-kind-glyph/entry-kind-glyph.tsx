import { View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../theme'

export type EntryKindGlyphName = 'moment' | 'dream'

export const ENTRY_KIND_STROKE_WIDTH = 1.25

type EntryKindGlyphProps = {
  name: EntryKindGlyphName
  size?: number
  color?: string
  accessibilityLabel?: string
}

export const EntryKindGlyph = ({
  name,
  size = sizes.glyph.kind,
  color,
  accessibilityLabel,
}: EntryKindGlyphProps) => {
  const { colors } = useTheme()
  const stroke = {
    stroke: color ?? colors.text.secondary,
    strokeWidth: ENTRY_KIND_STROKE_WIDTH,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    fill: 'none',
  }
  const labelled = accessibilityLabel !== undefined

  return (
    <View
      {...(labelled
        ? { accessible: true, accessibilityRole: 'image' as const, accessibilityLabel }
        : {
            accessible: false,
            accessibilityElementsHidden: true,
            importantForAccessibility: 'no-hide-descendants' as const,
          })}
    >
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        {name === 'moment' ? (
          <>
            <Circle cx={12} cy={12} r={6.5} {...stroke} />
            <Path d="M8.06 11.31 A4 4 0 0 1 11.31 8.06" {...stroke} />
          </>
        ) : (
          <>
            <Path d="M3.5 8.2 Q12 15.7 20.5 8.2" {...stroke} />
            <Path d="M6.42 12.43 L5.53 14.22" {...stroke} />
            <Path d="M12 13.8 L12 15.8" {...stroke} />
            <Path d="M17.58 12.43 L18.47 14.22" {...stroke} />
          </>
        )}
      </Svg>
    </View>
  )
}
