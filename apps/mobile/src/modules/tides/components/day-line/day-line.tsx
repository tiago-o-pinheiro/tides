import { View, useWindowDimensions } from 'react-native'
import Animated from 'react-native-reanimated'
import {
  SKY_NOTE_FONT_SCALE_CEILING,
  sizes,
  skyNoteIsCompact,
  skyNoteLines,
  typography,
} from '@tides/styleguide'
import { useTheme } from '@tides/ui/theme'
import { QuietAction } from '@tides/ui'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { skyNoteBlockHeight, skyNoteCappedFontScale } from '../sky-note/lib/sky-note-reserve'
import { useDayLineMotion } from './hooks/use-day-line-motion'
import { useDayLineReveal } from './hooks/use-day-line-reveal'
import { stylesFor } from './styles'

const PENDING_KEY = 'day-line:pending'

type DayLineProps = {
  text: string
  eventKey: string
  action?: DayLineAction | undefined
}

export type DayLineAction = {
  label: string
  accessibilityLabel: string
  onPress: () => void
}

export const DayLine = ({ text, eventKey, action }: DayLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { width: windowWidth, height: windowHeight, fontScale } = useWindowDimensions()
  const firstOpenToday = useDayLineReveal()
  const pending = firstOpenToday === null
  const shownText = pending ? '' : text
  const shownKey = pending ? PENDING_KEY : eventKey
  const motion = useDayLineMotion({
    eventKey: shownKey,
    resolved: shownText.length > 0,
    firstOpenToday: firstOpenToday === true,
  })
  const isCompact = skyNoteIsCompact(
    windowWidth,
    windowHeight,
    skyNoteCappedFontScale(fontScale),
  )
  const lineHeight = useCappedLineHeight(
    isCompact ? typography.skyNoteCompact.lineHeight : typography.voiceSmall.lineHeight,
    SKY_NOTE_FONT_SCALE_CEILING,
  )

  return (
    <View
      style={[
        styles.container,
        { height: skyNoteBlockHeight(windowWidth, windowHeight, fontScale) },
      ]}
    >
      <Animated.Text
        key={shownKey}
        style={[styles.text, isCompact ? typography.skyNoteCompact : null, { lineHeight }]}
        numberOfLines={skyNoteLines()}
        ellipsizeMode="tail"
        textBreakStrategy="simple"
        maxFontSizeMultiplier={SKY_NOTE_FONT_SCALE_CEILING}
        {...motion}
      >
        {shownText}
      </Animated.Text>
      {!pending && shownText.length > 0 && action ? (
        <View style={[styles.action, { marginTop: (lineHeight - sizes.touchTarget.min) / 2 }]}>
          <QuietAction
            label={action.label}
            accessibilityLabel={action.accessibilityLabel}
            onPress={action.onPress}
            scale="chrome"
            maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
            tone="tertiary"
          />
        </View>
      ) : null}
    </View>
  )
}
