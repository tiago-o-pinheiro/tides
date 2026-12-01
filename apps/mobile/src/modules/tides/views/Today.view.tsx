import { Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { type TimeOfDay } from '@tides/astro'
import { spacing, todayBottomReserve, typography } from '@tides/styleguide'
import { type TranslationKey } from '@tides/translations'
import { MoonDial } from '../../../common/components'
import { useCappedLineHeight } from '../../../common/hooks/use-capped-line-height'
import { useAuth } from '../../../core/services/auth'
import { requestLegalNoticeReopen, useTermsReadOnly } from '../../../core/services/legal-notice'
import { useTranslate } from '../../language'
import { useDayLine } from '../hooks/use-day-line'
import { useKeptThread } from '../hooks/use-kept-thread'
import { useInsightPoller } from '../hooks/use-insight-poller'
import { useTodayEntry } from '../hooks/use-today-entry'
import { useTodayDevRegenerate } from '../hooks/use-today-dev-regenerate'
import { useTodayMoodColor } from '../hooks/use-today-mood-color'
import { parseInsight } from '../lib/parse-insight'
import { type ResumingThread } from '../lib/resuming-thread'
import { MOOD_WORD_COLOR_IDX } from '../tides.layout'
import { AvatarButton } from '../components/avatar-button'
import { DayLine } from '../components/day-line'
import { TodayHeldView } from '../components/today-held-view'
import { GREETING_FONT_SCALE_CEILING, stylesFor } from './Today.view.styles'
import { useTheme } from '@tides/ui/theme'

type TodayViewProps = {
  greeting: string
  mood: number | null
  setMood: (next: number) => void
  held: boolean
  onOpenEntry: (resuming?: ResumingThread) => void
  onEditEntry?: (() => void) | undefined
  onOpenDay?: (() => void) | undefined
  heldDescriptor?: string | undefined
  heldMoodSlot?: number | null | undefined
  todayEntryId?: string | undefined
  onOpenYou?: (() => void) | undefined
  onOpenSupport?: (() => void) | undefined
  userName?: string
  promptTimeOfDay?: TimeOfDay
  safetyConcern?: boolean
  dialReady?: boolean | undefined
  dialLoadingText?: string | undefined
}

const DIAL_PROMPT_KEY: Record<TimeOfDay, TranslationKey> = {
  morning: 'today.dial.prompt.morning',
  noon: 'today.dial.prompt.afternoon',
  evening: 'today.dial.prompt.evening',
  night: 'today.dial.prompt.night',
}

export const TodayView = ({
  greeting,
  mood,
  setMood,
  held,
  onOpenEntry,
  onEditEntry,
  onOpenDay,
  heldDescriptor,
  heldMoodSlot,
  todayEntryId,
  onOpenYou,
  onOpenSupport,
  userName = '',
  promptTimeOfDay = 'evening',
  safetyConcern = false,
  dialReady = true,
  dialLoadingText,
}: TodayViewProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const insets = useSafeAreaInsets()
  const { user } = useAuth()
  const termsReadOnly = useTermsReadOnly()
  const { thread: keptThread, drop: dropThread } = useKeptThread()
  const dayLine = useDayLine({
    held,
    wordChosen: mood !== null,
    safetyConcern,
    termsReadOnly,
    keptThread,
    todayEntryId,
    onDropThread: dropThread,
  })
  const threadShowing = keptThread !== null && (
    dayLine.eventKey === `day-line:open:${keptThread.id}` ||
    dayLine.eventKey === `day-line:kept-today:${keptThread.id}`
  )
  const resumingThread = threadShowing && !held && todayEntryId === undefined && !termsReadOnly && !safetyConcern
    ? { id: keptThread.id, label: keptThread.label, sourceEntryId: keptThread.sourceEntryId }
    : null
  const greetingLineHeight = useCappedLineHeight(
    typography.display.lineHeight,
    GREETING_FONT_SCALE_CEILING,
  )
  const todayEntry = useTodayEntry().data
  const todayEntryFlagged = todayEntry?.safetyFlag === true
  const readableEntryId =
    user?.aiReflectionsEnabled === true && !safetyConcern && !todayEntryFlagged ? (todayEntryId ?? null) : null
  const { insight } = useInsightPoller(readableEntryId)
  const parsedInsight = parseInsight(insight)
  const supportInsight = safetyConcern
    ? { title: t('today.insight.support.title'), body: t('today.insight.support.body') }
    : null
  const shownInsight = supportInsight ?? parsedInsight
  const shownInsightId = supportInsight ? 'support' : insight?.id
  const onDevLongPress = useTodayDevRegenerate(todayEntryId)
  const { moodWords, moodWord, moodColorIdx } = useTodayMoodColor({
    mood,
    heldDescriptor,
    heldMoodSlot,
  })

  const promptKey = DIAL_PROMPT_KEY[promptTimeOfDay]
  const { firstCheckinSaved } = dayLine
  const bottomReserve = todayBottomReserve(insets.bottom)
  const idleHintKey = resumingThread
    ? 'today.dial.hint-resume'
    : firstCheckinSaved ? 'today.dial.hint-idle' : 'today.dial.hint-idle-first'

  return (
    <View style={styles.root}>
      <View style={{ paddingTop: insets.top + spacing[2] }}>
        <View style={styles.headerInner}>
          <View style={styles.headerRow}>
            <View style={styles.headerLead}>
              <Text
                style={[styles.greeting, { lineHeight: greetingLineHeight }]}
                maxFontSizeMultiplier={GREETING_FONT_SCALE_CEILING}
                numberOfLines={2}
              >
                {greeting}
              </Text>
            </View>
            {onOpenYou ? (
              <AvatarButton
                name={userName}
                onPress={onOpenYou}
                accessibilityLabel={t('you.avatar.a11y')}
              />
            ) : null}
          </View>
          <DayLine text={dayLine.text} eventKey={dayLine.eventKey} action={dayLine.action} />
        </View>
      </View>

      <View style={styles.body}>
        {!held || termsReadOnly ? (
          <MoonDial
            moodWords={moodWords}
            moodColorIdxList={MOOD_WORD_COLOR_IDX}
            value={termsReadOnly ? null : mood}
            promptText={t(promptKey)}
            hintIdleText={t(idleHintKey)}
            hintChosenText={t(resumingThread ? 'today.dial.hint-resume' : 'today.dial.hint-chosen')}
            hintHoldingText={t('today.dial.hint-holding')}
            onChange={setMood}
            onHoldComplete={() => {
              if (resumingThread) {
                onOpenEntry({ threadId: resumingThread.id, label: resumingThread.label, sourceEntryId: resumingThread.sourceEntryId })
              } else onOpenEntry()
            }}
            bottomReserve={bottomReserve}
            inviteHold={!firstCheckinSaved && !termsReadOnly}
            ready={dialReady}
            loadingText={dialLoadingText}
            settledLine={termsReadOnly ? t('legal.notice.readonly.today') : undefined}
            onRestingPress={termsReadOnly ? requestLegalNoticeReopen : undefined}
            restingPressHint={termsReadOnly ? t('legal.notice.readonly.dial.a11y') : undefined}
          />
        ) : (
          <TodayHeldView
            t={t}
            moodWord={moodWord ?? ''}
            moodColorIdx={moodColorIdx}
            restingOrbLabel={t(promptKey)}
            onEditEntry={onEditEntry}
            onOpenDay={onOpenDay}
            onOpenSupport={onOpenSupport}
            safetyConcern={safetyConcern}
            reflectionsEnabled={user?.aiReflectionsEnabled === true}
            insight={shownInsight}
            insightId={shownInsightId}
            entryId={readableEntryId ?? undefined}
            entryCapturedAt={todayEntry && todayEntry.id === readableEntryId ? todayEntry.capturedAt : undefined}
            onDevLongPressInsight={supportInsight ? undefined : onDevLongPress}
            bottomReserve={bottomReserve}
            insetTop={insets.top}
          />
        )}
      </View>
    </View>
  )
}
