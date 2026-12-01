import { type ReactNode } from 'react'
import { StyleSheet, Text, useWindowDimensions } from 'react-native'
import { layout, sizes, spacing, typography } from '@tides/styleguide'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'

const MEASURE_RELEASE_FONT_SCALE = 1.3

const ROLE_FACE = {
  atmosphere: typography.body,
  disclosure: typography.label,
  benefit: typography.body,
} as const

type OnbSubheadProps = { children: ReactNode; mode?: OnbMode; align?: 'left' | 'center' } & (
  | { role?: 'atmosphere'; italic?: boolean }
  | { role: 'disclosure' | 'benefit'; italic?: never }
)

export const OnbSubhead = ({
  children,
  mode = 'dark',
  role = 'atmosphere',
  italic = false,
  align = 'left',
}: OnbSubheadProps) => {
  const th = useOnbTheme(mode)
  const { fontScale } = useWindowDimensions()

  const isDisclosure = role === 'disclosure'
  const face = role === 'atmosphere' && italic ? typography.body : ROLE_FACE[role]
  const centredMeasure =
    isDisclosure && fontScale >= MEASURE_RELEASE_FONT_SCALE
      ? styles.releasedMeasure
      : styles.frozenMeasure

  return (
    <Text
      maxFontSizeMultiplier={isDisclosure ? undefined : sizes.fontScaleCeiling.title}
      style={[
        face,
        align === 'left' ? styles.leftAligned : [styles.centered, centredMeasure],
        { color: role === 'benefit' ? th.ink : th.inkSecondary },
      ]}
    >
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  leftAligned: {
    textAlign: 'left',
    alignSelf: 'stretch',
    paddingHorizontal: layout.screenGutter,
  },
  centered: {
    textAlign: 'center',
    alignSelf: 'center',
  },
  frozenMeasure: {
    paddingHorizontal: spacing[8],
    maxWidth: 320,
  },
  releasedMeasure: {
    paddingHorizontal: layout.screenGutter,
  },
})
