import { useEffect, useMemo, useState } from 'react'
import { Platform, Pressable, Text, useWindowDimensions, View } from 'react-native'
import Animated, { FadeIn } from 'react-native-reanimated'
import {
  duration,
  easing,
  revealTranslateY,
  sizes,
  skyNoteReserve,
  spacing,
  typography,
} from '@tides/styleguide'
import {
  ArrivalBlock,
  BREATHING_MIN,
  GLOW_SIZE_MUL,
  HEADER_TOP_BUDGET,
  MoodOrb,
  ORB_MIN,
  WaitLine,
} from '../../../../common/components'
import { arrivalSlotHeight } from '../../../../common/components/arrival-block/lib/arrival-slot-height'
import { useArrivalOnce } from '../../../../common/components/arrival-block/hooks/use-arrival-once'
import { useCappedLineHeight } from '../../../../common/hooks/use-capped-line-height'
import { useReduceMotion } from '../../../../common/hooks/use-reduce-motion'
import { type TranslateFn } from '../../../language'
import { skyNoteCappedFontScale } from '../sky-note/lib/sky-note-reserve'
import { useReadingWaitStage } from '../../hooks/use-reading-wait-stage'
import { useHeldCommitBeat } from '../../hooks/use-held-commit-beat'
import { useHeldOrbGlow } from '../../hooks/use-held-orb-glow'
import { withoutDanglingLead } from '../../lib/without-dangling-lead'
import { useTodayHeld, LONG_PRESS_DELAY_MS } from '../../hooks/use-today-held'
import { SupportOffer } from '../support-offer'
import { useOrbYield } from './hooks/use-orb-yield'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

const ORB_ACCESSIBILITY_ACTIONS = [{ name: 'longpress' }] as const

const LINE_KEPT_EMPTY = '\u00a0'

const HIDDEN_FROM_SCREEN_READER = {
  accessible: false,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants',
} as const

type TodayHeldViewProps = {
  t: TranslateFn
  moodWord: string
  moodColorIdx: 0 | 1 | 2 | 3 | 4
  restingOrbLabel: string
  onEditEntry?: (() => void) | undefined
  onOpenDay?: (() => void) | undefined
  onOpenSupport?: (() => void) | undefined
  safetyConcern: boolean
  reflectionsEnabled: boolean
  insight: { title: string; body: string } | null
  insightId?: string | undefined
  entryId?: string | undefined
  entryCapturedAt?: string | undefined
  onDevLongPressInsight?: (() => void) | undefined
  bottomReserve: number
  insetTop: number
}

export const TodayHeldView = ({
  t,
  moodWord,
  moodColorIdx,
  restingOrbLabel,
  onEditEntry,
  onOpenDay,
  onOpenSupport,
  safetyConcern,
  reflectionsEnabled,
  insight,
  insightId,
  entryId,
  entryCapturedAt,
  onDevLongPressInsight,
  bottomReserve,
  insetTop,
}: TodayHeldViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const { handleLongPress } = useTodayHeld({ onEditEntry })
  const orbGlow = useHeldOrbGlow()
  const { commitPulse } = useHeldCommitBeat()

  const [showWaitLine, setShowWaitLine] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowWaitLine(true), duration.holdingDelay)
    return () => clearTimeout(timer)
  }, [])

  const waiting = insight === null && !safetyConcern && reflectionsEnabled
  const waitStage = useReadingWaitStage(waiting && entryId !== undefined ? { id: entryId, capturedAt: entryCapturedAt } : null)

  const reduceMotion = useReduceMotion()
  const { shouldFade } = useArrivalOnce(insightId ?? '')
  const orbYieldStyle = useOrbYield(
    insight !== null && insightId !== undefined && shouldFade && !reduceMotion,
  )

  const { width: windowWidth, height: windowHeight, fontScale } = useWindowDimensions()
  const holdsMood = moodWord.trim().length > 0
  const eyebrowLineHeight = useCappedLineHeight(typography.eyebrow.lineHeight, sizes.fontScaleCeiling.fixed)

  const orbSize = useMemo(() => {
    const fixedSpacing = spacing[4] + spacing[4]
    const captionHeight =
      typography.eyebrow.lineHeight +
      spacing[2] +
      typography.moodWord.lineHeight
    const fixedChrome =
      fixedSpacing + captionHeight + spacing[6] + arrivalSlotHeight()

    const available =
      windowHeight -
      (insetTop +
        HEADER_TOP_BUDGET +
        skyNoteReserve(windowWidth, windowHeight, skyNoteCappedFontScale(fontScale))) -
      bottomReserve
    const ideal = (available - fixedChrome - BREATHING_MIN) / (GLOW_SIZE_MUL - 0.5)
    return Math.min(sizes.orb.default, Math.max(ORB_MIN, ideal))
  }, [windowWidth, windowHeight, fontScale, insetTop, bottomReserve])

  return (
    <Animated.View
      style={[styles.held, { paddingBottom: bottomReserve }]}
      entering={FadeIn.duration(duration.slow)
        .easing(easing.gentle)
        .withInitialValues({ transform: [{ translateY: revealTranslateY }] })}
    >
      <View style={styles.orbBlock}>
        <Animated.View style={orbYieldStyle}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={holdsMood ? `${t('today.held-eyebrow')}, ${moodWord}` : restingOrbLabel}
            accessibilityHint={t('today.held.orb.a11y-hint')}
            accessibilityActions={ORB_ACCESSIBILITY_ACTIONS}
            onAccessibilityAction={handleLongPress}
            onLongPress={handleLongPress}
            onPressIn={orbGlow.handlePressIn}
            onPressOut={orbGlow.handlePressOut}
            delayLongPress={LONG_PRESS_DELAY_MS}
            disabled={!onEditEntry}
            style={[styles.orbBox, { width: orbSize, height: orbSize }]}
          >
            <MoodOrb
              size={orbSize}
              moodIdx={moodColorIdx}
              glowProgress={orbGlow.glowProgress}
              commitPulse={commitPulse}
            />
          </Pressable>
        </Animated.View>
        <View
          style={[styles.caption, { marginTop: spacing[4] }]}
          {...(holdsMood ? {} : HIDDEN_FROM_SCREEN_READER)}
        >
          <Text
            style={[styles.eyebrow, { lineHeight: eyebrowLineHeight }]}
            maxFontSizeMultiplier={sizes.fontScaleCeiling.fixed}
          >
            {holdsMood ? t('today.held-eyebrow') : LINE_KEPT_EMPTY}
          </Text>
          <Text style={styles.word} maxFontSizeMultiplier={1.3}>
            {holdsMood ? moodWord : LINE_KEPT_EMPTY}
          </Text>
        </View>
      </View>

      {insight && insightId ? (
        <ArrivalBlock
          key={insightId}
          insightId={insightId}
          title={insight.title}
          body={withoutDanglingLead(insight.body)}
          onPress={onOpenDay}
          onDevLongPress={onDevLongPressInsight}
        />
      ) : !insight && !safetyConcern && showWaitLine ? (
        <View style={[styles.waitSlot, { height: arrivalSlotHeight(fontScale, Platform.OS) }]}>
          <WaitLine reflectionsEnabled={reflectionsEnabled} stage={waitStage} />
        </View>
      ) : null}

      {onOpenSupport && safetyConcern ? (
        <SupportOffer
          label={t('today.support.offer')}
          accessibilityLabel={t('today.support.offer-a11y')}
          onPress={onOpenSupport}
        />
      ) : null}
    </Animated.View>
  )
}
