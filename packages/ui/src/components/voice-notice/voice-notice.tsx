import { type ReactNode } from 'react'
import { Text, View, useWindowDimensions } from 'react-native'
import { sizes } from '@tides/styleguide'
import { useTheme } from '../../hooks/use-theme'
import { ChromeGlyph } from '../chrome-glyph'
import { stylesFor } from './styles'

const STACK_ABOVE_FONT_SCALE = 1.15
const TITLE_LINES = 2
const BODY_LINES = 3

type VoiceNoticeProps = {
  title: string
  body?: string | undefined
  glyph?: 'mic-off' | undefined
  children?: ReactNode
}

export const VoiceNotice = ({ title, body, glyph, children }: VoiceNoticeProps) => {
  const { colors, scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { fontScale } = useWindowDimensions()
  const stacked = fontScale > STACK_ABOVE_FONT_SCALE

  return (
    <View style={styles.container} accessible={false} accessibilityLiveRegion="polite">
      {glyph ? <ChromeGlyph name={glyph} size={sizes.glyph.kind} color={colors.text.tertiary} /> : null}
      <Text style={styles.title} numberOfLines={TITLE_LINES} maxFontSizeMultiplier={sizes.voice.fontScaleCeiling}>
        {title}
      </Text>
      {body ? (
        <Text style={styles.body} numberOfLines={BODY_LINES} maxFontSizeMultiplier={sizes.voice.fontScaleCeiling}>
          {body}
        </Text>
      ) : null}
      {children ? <View style={[styles.actions, stacked ? styles.actionsStacked : null]}>{children}</View> : null}
    </View>
  )
}
