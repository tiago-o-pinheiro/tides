import { FlexWidget } from 'react-native-android-widget'
import { SkyWidgetMoon } from '../sky-widget-moon'
import type { WidgetMoon } from '../../resolve-widget-content'

type SkyWidgetTextlessProps = {
  moon: WidgetMoon
  glowMoodIdx: number | null
  southern: boolean
  moonSize: number
}

export const SkyWidgetTextless = ({
  moon,
  glowMoodIdx,
  southern,
  moonSize,
}: SkyWidgetTextlessProps) => (
  <FlexWidget
    style={{ width: 'match_parent', height: 'match_parent', alignItems: 'center', justifyContent: 'center' }}
  >
    <SkyWidgetMoon
      moon={moon}
      moonSize={moonSize}
      glowMoodIdx={glowMoodIdx}
      southern={southern}
    />
  </FlexWidget>
)
