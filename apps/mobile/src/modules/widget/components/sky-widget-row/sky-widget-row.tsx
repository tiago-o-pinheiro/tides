import { FlexWidget, TextWidget } from 'react-native-android-widget'
import { darkColors as colors, FONT_FAMILIES, widget } from '@tides/styleguide'
import { SkyWidgetMoon } from '../sky-widget-moon'
import type { WidgetMoon, WidgetTextContent } from '../../resolve-widget-content'
import type { WhisperChrome, WhisperType } from '../../fit-whisper-type'
import { toWidgetColor } from '../../svg/to-widget-color'

export type SkyWidgetRowVariant = 'medium' | 'large'

type SkyWidgetRowProps = {
  moon: WidgetMoon
  glowMoodIdx: number | null
  southern: boolean
  text: NonNullable<WidgetTextContent>
  variant: SkyWidgetRowVariant
  type: WhisperType
}

export const skyWidgetRowChrome = (variant: SkyWidgetRowVariant): WhisperChrome => ({
  horizontal: 2 * widget.sky.padding + widget.sky.glyphSize[variant] + widget.sky.rowGap,
  vertical: 2 * widget.sky.padding,
})

export const skyWidgetRowWhisperWidth = (width: number, variant: SkyWidgetRowVariant): number =>
  width - skyWidgetRowChrome(variant).horizontal

export const skyWidgetRowWhisperHeight = (height: number, variant: SkyWidgetRowVariant): number =>
  height - skyWidgetRowChrome(variant).vertical

/**
 * The wide sizes are one page, not a quote card: the glyph sits left, the whisper
 * reads left-aligned beside it, and the pair is centred vertically as a single
 * group rather than pinned to opposite edges.
 */
export const SkyWidgetRow = ({
  moon,
  glowMoodIdx,
  southern,
  text,
  variant,
  type,
}: SkyWidgetRowProps) => (
  <FlexWidget
    style={{
      width: 'match_parent',
      height: 'match_parent',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-start',
    }}
  >
    <SkyWidgetMoon
      moon={moon}
      moonSize={widget.sky.glyphSize[variant]}
      glowMoodIdx={glowMoodIdx}
      southern={southern}
      inset={{ left: widget.sky.padding, top: 0 }}
    />
    <FlexWidget style={{ width: widget.sky.rowGap, height: 1 }} />
    <FlexWidget
      style={{
        flex: 1,
        flexDirection: 'column',
        justifyContent: 'center',
        marginVertical: widget.sky.padding,
        marginRight: widget.sky.padding,
      }}
    >
      <TextWidget
        text={text.whisper}
        maxLines={type.maxLines}
        truncate="END"
        allowFontScaling={false}
        style={{
          width: 'match_parent',
          textAlign: 'left',
          fontFamily: FONT_FAMILIES.primaryItalicLight,
          fontSize: type.fontSize,
          lineHeight: type.lineHeight,
          color: toWidgetColor(colors.text.primary, widget.whisper.ink),
        }}
      />
    </FlexWidget>
  </FlexWidget>
)
