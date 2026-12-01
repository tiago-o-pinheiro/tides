import { type LayoutChangeEvent } from 'react-native'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { duration, easing } from '@tides/styleguide'
import { VoiceNotice, VoiceOrb, VoiceStatus } from '@tides/ui'
import { useReduceMotion } from '../../../../../common/hooks/use-reduce-motion'
import { useTranslate } from '../../../../language'
import type { VoicePanelModel } from '../hooks/use-voice-entry'
import { voicePanelViewOf } from '../lib/voice-panel-view'
import { VoiceNoticeActions } from '../voice-notice-actions'
import { styles } from './styles'

type VoicePanelProps = {
  panel: VoicePanelModel
  onHeight: (height: number) => void
}

export const VoicePanel = ({ panel, onHeight }: VoicePanelProps) => {
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReduceMotion()
  const view = voicePanelViewOf(panel)
  const subLine = view.subKeys.map((key) => t(key)).join(' ')
  const motion = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.fast).easing(easing.gentle),
        exiting: FadeOut.duration(duration.fast).easing(easing.gentle),
      }

  const handleLayout = (event: LayoutChangeEvent) => onHeight(event.nativeEvent.layout.height)

  return (
    <Animated.View style={[styles.zone, { paddingBottom: insets.bottom }]} onLayout={handleLayout} {...motion}>
      {view.orb !== null ? (
        <VoiceOrb
          phase={view.orb}
          level={panel.level}
          onPress={panel.state.status === 'listening' ? panel.stop : panel.start}
          accessibilityLabel={t(panel.state.status === 'listening' ? 'voice.orb.stop' : 'voice.orb.start')}
        />
      ) : null}
      {view.noticeKey !== null ? (
        <VoiceNotice
          title={t(view.noticeKey)}
          body={view.bodyKey !== null ? t(view.bodyKey) : undefined}
          glyph={view.denied ? 'mic-off' : undefined}
        >
          {view.actions.length > 0 ? (
            <VoiceNoticeActions
              actions={view.actions}
              onSettings={panel.openSettings}
              onRetry={panel.retry}
              onWrite={panel.writeInstead}
            />
          ) : null}
        </VoiceNotice>
      ) : null}
      {view.statusKey !== null ? <VoiceStatus status={t(view.statusKey)} sub={subLine.length > 0 ? subLine : undefined} /> : null}
    </Animated.View>
  )
}
