import { StyleSheet, Text, View } from 'react-native'
import { sizes, spacing, typography } from '@tides/styleguide'
import { MoonCrescentGlyph } from '@tides/ui'
import { useOnbTheme, type OnbMode } from '../onboarding.theme'

type WordmarkProps = {
  mode?: OnbMode
  size?: 'default' | 'hero'
}

const GLYPH_SIZE = { default: sizes.wordmark.glyph, hero: sizes.wordmark.glyphHero } as const

export const Wordmark = ({ mode = 'dark', size = 'default' }: WordmarkProps) => {
  const th = useOnbTheme(mode)
  const isHero = size === 'hero'
  const glyphSize = GLYPH_SIZE[size]

  return (
    <View style={styles.root}>
      <MoonCrescentGlyph size={glyphSize} maskId="wm-mask" ringColor={th.hairlineStrong} />
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.15}
        style={[
          isHero ? typography.onbWordmarkHero : typography.onbWordmark,
          {
            color: th.ink,
            marginTop: isHero ? spacing[3] : spacing[2] + 2,
          },
        ]}
      >
        tides
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    justifyContent: 'center',
  },
})
