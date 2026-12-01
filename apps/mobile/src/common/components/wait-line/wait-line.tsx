import { useMemo } from 'react'
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated'
import { duration, easing } from '@tides/styleguide'
import { type TranslationKey } from '@tides/translations'
import { useTranslate } from '../../../modules/language'
import { useReduceMotion } from '../../hooks/use-reduce-motion'
import { chunksOf } from '../../lib/text-chunks'
import { type ReadingWaitStage } from '../../lib/reading-wait-stage'
import { SweepChunk } from './sweep-chunk'
import { useSweepPhase } from './hooks/use-sweep-phase'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const WAIT_FONT_SCALE_MAX = 1.4

export type WaitLineState = 'waiting' | 'offline'

type WaitLineProps = {
  reflectionsEnabled: boolean
  state?: WaitLineState
  align?: 'center' | 'start'
  fontScaleCeiling?: number
  stage?: ReadingWaitStage
}

const WAIT_TEXT_KEY_BY_STAGE: Readonly<Record<ReadingWaitStage, TranslationKey>> = {
  0: 'today.insight.waiting',
  1: 'today.insight.waiting.slow',
  2: 'today.insight.waiting.long',
  3: 'today.insight.waiting.rest',
}

const waitTextKey = (reflectionsEnabled: boolean, state: WaitLineState, stage: ReadingWaitStage): TranslationKey => {
  if (!reflectionsEnabled) return 'today.insight.off'
  if (state === 'offline') return 'day.reading.offline'
  return WAIT_TEXT_KEY_BY_STAGE[stage]
}

export const WaitLine = ({
  reflectionsEnabled,
  state = 'waiting',
  align = 'center',
  fontScaleCeiling = WAIT_FONT_SCALE_MAX,
  stage = 0,
}: WaitLineProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const reduceMotion = useReduceMotion()

  const sweeping = reflectionsEnabled && state === 'waiting' && stage < 3 && !reduceMotion
  const phase = useSweepPhase(sweeping)

  const text = t(waitTextKey(reflectionsEnabled, state, stage))
  const chunks = useMemo(() => chunksOf(text), [text])

  const motionProps = reduceMotion
    ? {}
    : {
        entering: FadeIn.duration(duration.gentle).easing(easing.gentle),
        exiting: FadeOut.duration(duration.normal).easing(easing.exit),
      }

  return (
    <Animated.Text
      key={text}
      style={[styles.line, align === 'start' ? styles.lineStart : null]}
      accessible
      accessibilityLabel={text}
      accessibilityLiveRegion="polite"
      maxFontSizeMultiplier={fontScaleCeiling}
      {...motionProps}
    >
      {sweeping
        ? chunks.map((chunk, index) => (
            <SweepChunk key={index} text={chunk.text} u={chunk.u} phase={phase} />
          ))
        : text}
    </Animated.Text>
  )
}
