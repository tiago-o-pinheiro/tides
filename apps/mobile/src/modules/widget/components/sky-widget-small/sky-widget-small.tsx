import { FlexWidget, TextWidget } from 'react-native-android-widget'
import { darkColors as colors, FONT_FAMILIES, widget } from '@tides/styleguide'
import { SkyWidgetMoon } from '../sky-widget-moon'
import type { WidgetMoon, WidgetTextContent } from '../../resolve-widget-content'
import type { WhisperChrome, WhisperType } from '../../fit-whisper-type'
import { toWidgetColor } from '../../svg/to-widget-color'

type SkyWidgetSmallProps = {
  moon: WidgetMoon
  glowMoodIdx: number | null
  southern: boolean
  text: NonNullable<WidgetTextContent>
  type: WhisperType
}

export const skyWidgetSmallChrome: WhisperChrome = {
  horizontal: 2 * widget.sky.compactGutter,
  vertical: 2 * widget.sky.padding + widget.sky.glyphSize.small + widget.sky.columnGap,
}

export const skyWidgetSmallWhisperWidth = (width: number): number =>
  width - skyWidgetSmallChrome.horizontal

export const skyWidgetSmallWhisperHeight = (height: number): number =>
  height - skyWidgetSmallChrome.vertical

export const SkyWidgetSmall = ({
  moon,
  glowMoodIdx,
  southern,
  text,
  type,
}: SkyWidgetSmallProps) => (
  <FlexWidget
    style={{
      width: 'match_parent',
      height: 'match_parent',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <SkyWidgetMoon
      moon={moon}
      moonSize={widget.sky.glyphSize.small}
      glowMoodIdx={glowMoodIdx}
      southern={southern}
      inset={{ left: 0, top: widget.sky.padding }}
    />
    <FlexWidget style={{ height: widget.sky.columnGap, width: 1 }} />
    <TextWidget
      text={text.whisper}
      maxLines={type.maxLines}
      truncate="END"
      allowFontScaling={false}
      style={{
        width: 'match_parent',
        marginHorizontal: widget.sky.compactGutter,
        marginBottom: widget.sky.padding,
        textAlign: 'center',
        fontFamily: FONT_FAMILIES.primaryItalicLight,
        fontSize: type.fontSize,
        lineHeight: type.lineHeight,
        color: toWidgetColor(colors.text.primary, widget.whisper.ink),
      }}
    />
  </FlexWidget>
)
