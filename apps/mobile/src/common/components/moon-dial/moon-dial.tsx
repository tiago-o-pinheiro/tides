import { useMemo } from 'react'
import { useWindowDimensions, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { delay, duration, easing, sizes, skyNoteReserve } from '@tides/styleguide'
import { skyNoteCappedFontScale } from '../../../modules/tides/components/sky-note/lib/sky-note-reserve'
import { StarDust } from '../star-dust'
import { MoodOrb } from '../mood-orb'
import { DialPrompt } from './components/dial-prompt'
import { DialWord } from './components/dial-word'
import { DialBeads } from './components/dial-beads'
import { DialHint } from './components/dial-hint'
import { DialSettledLine } from './components/dial-settled-line'
import { HoldInvitationRing } from './components/hold-invitation-ring'
import { useMoonDialGesture } from './hooks/use-moon-dial-gesture'
import { useLowerChromeReveal } from './hooks/use-lower-chrome-reveal'
import { useDialLoadingGlow } from './hooks/use-dial-loading-glow'
import { useOrbCenterGlide } from './hooks/use-orb-center-glide'
import { useOrbAccessibility } from './hooks/use-orb-accessibility'
import { useRestingPress } from './hooks/use-resting-press'
import { useResumedFromSettled } from './hooks/use-resumed-from-settled'
import { styles, ORB_HIT_SLOP } from './styles'
import { byScheme, useTheme } from '@tides/ui/theme'

type MoodFamilyIdx = 0 | 1 | 2 | 3 | 4

type MoonDialProps = {
  moodWords: readonly string[]
  moodColorIdxList: readonly MoodFamilyIdx[]
  value: number | null
  promptText: string
  hintIdleText: string
  hintChosenText: string
  hintHoldingText: string
  onChange: (next: number) => void
  onHoldComplete: () => void
  bottomReserve: number
  ready?: boolean | undefined
  loadingText?: string | undefined
  inviteHold?: boolean
  settledLine?: string | undefined
  onRestingPress?: (() => void) | undefined
  restingPressHint?: string | undefined
}

export const HEADER_TOP_BUDGET = 120
const DIAL_CHROME = 220
export const BREATHING_MIN = 32
export const ORB_MIN = 180

const SETTLE_LINE_DELAY_MS = 480
const SETTLE_LINE_DELAY_MS_REDUCED = 180

const orbFamilyByIndexFor = byScheme((colors) => ({
  0: colors.orb.tide,
  1: colors.orb.low,
  2: colors.orb.neutral,
  3: colors.orb.good,
  4: colors.orb.great,
} as const))

export const MoonDial = ({
  moodWords,
  moodColorIdxList,
  value,
  promptText,
  hintIdleText,
  hintChosenText,
  hintHoldingText,
  onChange,
  onHoldComplete,
  bottomReserve,
  ready = true,
  loadingText,
  inviteHold = false,
  settledLine,
  onRestingPress,
  restingPressHint,
}: MoonDialProps) => {
  const { scheme, isLight: isLightTheme } = useTheme()
  const ORB_FAMILY_BY_INDEX = orbFamilyByIndexFor(scheme)
  const beadCount = moodWords.length
  const { width: windowWidth, height: windowHeight, fontScale } = useWindowDimensions()
  const { top: insetTop } = useSafeAreaInsets()
  const reducedMotion = useReducedMotion()

  const orbSize = useMemo(() => {
    const available =
      windowHeight -
      (insetTop +
        HEADER_TOP_BUDGET +
        skyNoteReserve(windowWidth, windowHeight, skyNoteCappedFontScale(fontScale))) -
      DIAL_CHROME -
      bottomReserve -
      BREATHING_MIN
    return Math.min(sizes.orb.dial, Math.max(ORB_MIN, available))
  }, [windowWidth, windowHeight, fontScale, insetTop, bottomReserve])

  const { containerStyle: lowerChromeStyle, interactive } = useLowerChromeReveal(ready)

  const {
    composed,
    scrub,
    holdProgress,
    aimedIndex,
    displayedWordIndex,
    displayedMoodFamily,
    dragging,
    holding,
    commitPulse,
    handleBeadJump,
  } = useMoonDialGesture({
    value,
    beadCount,
    interactive,
    onChange,
    onHoldComplete,
  })

  const { pulse: loadingPulse } = useDialLoadingGlow(ready)
  const orbGlowProgress = useDerivedValue(() => (ready ? holdProgress.value : loadingPulse.value))

  const orbAccessibility = useOrbAccessibility({
    ready: interactive,
    value,
    moodWords,
    promptText,
    hintIdleText,
    hintChosenText,
    onHoldComplete,
  })

  const restingPress = useRestingPress({
    onRestingPress: settledLine === undefined ? undefined : onRestingPress,
    label: settledLine,
    hint: restingPressHint,
  })

  const { rootRef, orbRef, centerOffsetY } = useOrbCenterGlide(ready)
  const orbCenterStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: centerOffsetY.value }, { scale: restingPress.scale.value }],
  }))

  const hasChosen = value !== null
  const isLive = hasChosen || dragging
  const aimedJS = aimedIndex ?? value ?? 0
  const renderIndex = isLive ? aimedJS : null

  const orbPigmentIndex = isLive ? displayedMoodFamily ?? aimedJS : null
  const aimedMoodFamily: MoodFamilyIdx | null =
    orbPigmentIndex === null ? null : moodColorIdxList[orbPigmentIndex] ?? null

  const beadFamily: MoodFamilyIdx | null =
    renderIndex === null ? null : moodColorIdxList[renderIndex] ?? null
  const beadFamilyTints = beadFamily === null
    ? null
    : ORB_FAMILY_BY_INDEX[beadFamily]
  const tintCore = (isLightTheme ? beadFamilyTints?.mapCore : beadFamilyTints?.core) ?? null
  const tintHalo = beadFamilyTints?.halo ?? null

  const hintText =
    holding === true
      ? hintHoldingText
      : value === null
        ? hintIdleText
        : hintChosenText

  const hintEmphasized = holding !== true && value !== null

  const promptDisplayText = ready ? promptText : loadingText ?? promptText

  const settled = settledLine !== undefined
  const chromeFadeMs = reducedMotion ? duration.normal : duration.background
  const settleLineDelayMs = reducedMotion
    ? SETTLE_LINE_DELAY_MS_REDUCED
    : SETTLE_LINE_DELAY_MS
  const resumedFromSettled = useResumedFromSettled(settled)
  const chromeResuming = resumedFromSettled
    ? reducedMotion
      ? FadeIn.duration(duration.normal).reduceMotion(ReduceMotion.Never)
      : FadeIn.duration(duration.gentle)
          .easing(easing.gentle)
          .delay(delay.beat)
          .reduceMotion(ReduceMotion.Never)
    : null
  const resumingProps = chromeResuming === null ? {} : { entering: chromeResuming }
  const chromeExiting = FadeOut.duration(chromeFadeMs)
    .easing(easing.gentle)
    .reduceMotion(ReduceMotion.Never)

  return (
    <View style={styles.root} ref={rootRef}>
      <StarDust />

      <View
        style={[styles.column, { paddingBottom: bottomReserve }]}
        accessible={ready ? undefined : true}
        accessibilityLabel={ready ? undefined : loadingText}
        accessibilityState={ready ? undefined : { busy: true }}
      >
        <View style={styles.idleSpacer} />

        {settled ? null : (
          <DialPrompt text={promptDisplayText} holdProgress={holdProgress} />
        )}

        <View style={styles.orbSpacer} />

        <GestureDetector gesture={restingPress.gesture ?? composed}>
          <Animated.View
            ref={orbRef}
            style={[styles.orbHit, { width: orbSize, height: orbSize }, orbCenterStyle]}
            hitSlop={ORB_HIT_SLOP}
            {...orbAccessibility}
            {...restingPress.accessibility}
          >
            {inviteHold ? (
              <HoldInvitationRing orbSize={orbSize} value={value} holding={holding} />
            ) : null}
            <MoodOrb
              size={orbSize}
              moodIdx={aimedMoodFamily}
              awake={isLive}
              glowing={!ready || holding}
              glowProgress={orbGlowProgress}
              commitPulse={commitPulse}
            />
          </Animated.View>
        </GestureDetector>

        <Animated.View
          style={[styles.lowerChrome, lowerChromeStyle]}
          pointerEvents={interactive && !settled ? 'auto' : 'none'}
          importantForAccessibility={interactive ? 'auto' : 'no-hide-descendants'}
          accessibilityElementsHidden={!interactive}
        >
          <View style={styles.wordSpacer} />

          {settledLine !== undefined ? (
            <DialSettledLine
              text={settledLine}
              delayMs={settleLineDelayMs}
              durationMs={chromeFadeMs}
              hiddenFromAssistiveTech={restingPress.accessibility !== null}
            />
          ) : (
            <Animated.View {...resumingProps} exiting={chromeExiting}>
              <DialWord
                moodWords={moodWords}
                displayedWordIndex={displayedWordIndex}
                live={isLive}
                holding={holding}
                holdProgress={holdProgress}
              />
            </Animated.View>
          )}

          <View style={styles.beadsSpacer} />

          {settled ? null : (
            <Animated.View {...resumingProps} exiting={chromeExiting}>
              <DialBeads
                moodWords={moodWords}
                scrub={scrub}
                aimedJS={aimedJS}
                holdProgress={holdProgress}
                tintCore={tintCore}
                tintHalo={tintHalo}
                active={isLive}
                dragging={dragging}
                holding={holding}
                value={value}
                interactive={interactive}
                onJump={handleBeadJump}
              />
            </Animated.View>
          )}

          <View style={styles.hintSpacer} />

          {settled ? null : (
            <Animated.View {...resumingProps} exiting={chromeExiting}>
              <DialHint text={hintText} emphasized={hintEmphasized} />
            </Animated.View>
          )}
        </Animated.View>

        <View style={styles.bottomSpacer} />
      </View>
    </View>
  )
}
