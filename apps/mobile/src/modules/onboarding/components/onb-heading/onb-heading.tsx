import { type ReactNode } from 'react'
import { StyleSheet, Text } from 'react-native'
import { layout, spacing, typography } from '@tides/styleguide'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'

type OnbHeadingProps = {
  children: ReactNode
  mode?: OnbMode
  align?: 'left' | 'center'
}

export const OnbHeading = ({
  children,
  mode = 'dark',
  align = 'left',
}: OnbHeadingProps) => {
  const th = useOnbTheme(mode)
  return (
    <Text
      accessibilityRole="header"
      maxFontSizeMultiplier={1.4}
      style={[
        typography.title2,
        align === 'center' ? styles.centered : styles.leftAligned,
        { color: th.ink },
      ]}
    >
      {children}
    </Text>
  )
}

const styles = StyleSheet.create({
  leftAligned: {
    textAlign: 'left',
    paddingHorizontal: layout.screenGutter,
  },
  centered: {
    textAlign: 'center',
    paddingHorizontal: spacing[8],
  },
})
