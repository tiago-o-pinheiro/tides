import { FlexWidget } from 'react-native-android-widget'
import { darkColors as colors, widget } from '@tides/styleguide'
import type { SupportedLocale } from '@tides/translations'
import { buildWidgetA11yLabel } from '../../a11y/build-widget-a11y-label'
import { fitWhisperType, type WhisperType } from '../../fit-whisper-type'
import type { WidgetContent } from '../../resolve-widget-content'
import type { WidgetSize } from '../../resolve-widget-size'
import { SKY_WIDGET_TAP_DESTINATION } from '../../sky-widget-config'
import { toWidgetColor } from '../../svg/to-widget-color'
import { SkyWidgetRow, skyWidgetRowChrome } from '../sky-widget-row'
import { SkyWidgetSmall, skyWidgetSmallChrome } from '../sky-widget-small'
import { SkyWidgetTextless } from '../sky-widget-textless'

export type SkyWidgetProps = {
  content: WidgetContent
  size: WidgetSize
  width: number
  height: number
  locale: SupportedLocale
  fontScale: number
}

type WhisperFit = Pick<SkyWidgetProps, 'size' | 'width' | 'height' | 'fontScale'>

const fitWhisper = ({ size, width, height, fontScale }: WhisperFit): WhisperType | null =>
  fitWhisperType({
    width,
    height,
    chrome: size === 'small' ? skyWidgetSmallChrome : skyWidgetRowChrome(size),
    budget: widget.whisper[size],
    fontScale,
  })

const renderBody = ({ content, size, width, height, fontScale }: SkyWidgetProps) => {
  const { moon, glowMoodIdx, southern, text } = content
  const type = text === null ? null : fitWhisper({ size, width, height, fontScale })

  if (text === null || type === null) {
    return (
      <SkyWidgetTextless
        moon={moon}
        glowMoodIdx={glowMoodIdx}
        southern={southern}
        moonSize={
          size === 'small' ? widget.moonSize.textlessSmall : widget.moonSize.textlessMedium
        }
      />
    )
  }

  if (size === 'small') {
    return (
      <SkyWidgetSmall
        moon={moon}
        glowMoodIdx={glowMoodIdx}
        southern={southern}
        text={text}
        type={type}
      />
    )
  }

  return (
    <SkyWidgetRow
      moon={moon}
      glowMoodIdx={glowMoodIdx}
      southern={southern}
      text={text}
      variant={size}
      type={type}
    />
  )
}

export const SkyWidget = (props: SkyWidgetProps) => (
  <FlexWidget
    clickAction="OPEN_URI"
    clickActionData={{ uri: SKY_WIDGET_TAP_DESTINATION }}
    accessibilityLabel={buildWidgetA11yLabel(props.content, props.locale)}
    style={{
      width: 'match_parent',
      height: 'match_parent',
      backgroundColor: toWidgetColor(colors.background.base, widget.surface.fillOpacity),
      borderRadius: widget.cornerRadiusFallbackDp,
      overflow: 'hidden',
    }}
  >
    {renderBody(props)}
  </FlexWidget>
)
