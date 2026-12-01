import {
  OverlapWidget,
  SvgWidget,
  TextWidget,
  type OverlapWidgetProps,
} from 'react-native-android-widget'
import { darkColors as colors, FONT_FAMILIES, widget } from '@tides/styleguide'
import { fitDescriptorFontSize } from '../../fit-descriptor-font-size'
import type { TodayWidgetState } from '../../resolve-today-widget-state'
import { buildTodayOrbSvg } from '../../svg/build-today-orb-svg'
import { toWidgetColor } from '../../svg/to-widget-color'
import { resolveTodayWidgetGeometry } from '../../today-widget-geometry'
import { TODAY_WIDGET_TAP_DESTINATION } from '../../today-widget-config'

export type TodayWidgetProps = {
  state: TodayWidgetState
  word: string | null
  width: number
  height: number
  accessibilityLabel: string
}

export const TodayWidget = ({
  state,
  word,
  width,
  height,
  accessibilityLabel,
}: TodayWidgetProps) => {
  const geometry = resolveTodayWidgetGeometry(width, height)
  const plate: OverlapWidgetProps = {
    clickAction: 'OPEN_URI',
    clickActionData: { uri: TODAY_WIDGET_TAP_DESTINATION },
    accessibilityLabel,
    style: {
      width: 'match_parent',
      height: 'match_parent',
      backgroundColor: toWidgetColor(colors.background.base, widget.surface.fillOpacity),
      borderRadius: widget.cornerRadiusFallbackDp,
      overflow: 'hidden',
    },
  }

  if (geometry === null) return <OverlapWidget {...plate} />

  const orbSvg = buildTodayOrbSvg(
    state.held
      ? { moodIdx: state.moodIdx, intensityFraction: state.intensityFraction }
      : { moodIdx: null, intensityFraction: null },
  )

  return (
    <OverlapWidget {...plate}>
      <SvgWidget
        svg={orbSvg}
        style={{
          width: geometry.orbCanvasSize,
          height: geometry.orbCanvasSize,
          marginLeft: geometry.orbCanvasLeft,
          marginTop: geometry.orbCanvasTop,
        }}
      />
      {state.held && word !== null ? (
        <TextWidget
          text={word}
          maxLines={1}
          truncate="END"
          allowFontScaling={false}
          style={{
            width: 'match_parent',
            height: geometry.descriptorHeight,
            marginTop: geometry.descriptorTop,
            paddingLeft: geometry.descriptorGutter,
            paddingRight: geometry.descriptorGutter,
            textAlign: 'center',
            fontFamily: FONT_FAMILIES.primaryItalicLight,
            fontSize: fitDescriptorFontSize(word, geometry.descriptorAvailableWidth),
            lineHeight: widget.today.descriptorType.lineHeight,
            color: toWidgetColor(colors.text.primary, widget.today.descriptorInk),
          }}
        />
      ) : null}
    </OverlapWidget>
  )
}
