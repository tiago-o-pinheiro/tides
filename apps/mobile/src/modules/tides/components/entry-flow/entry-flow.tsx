import { Keyboard, View } from 'react-native'
import { type TimeOfDay } from '@tides/astro'
import { type Models } from '@tides/models'
import type { KeptWordsOnDay } from '../../../../core/services/cache'
import { useAuth } from '../../../../core/services/auth'
import { useTranslate } from '../../../language'
import { NotifyInvite } from '../../../notifications/components/notify-invite'
import { isSameLocalDay } from '../../lib/same-local-day'
import { MOOD_WORD_KEYS } from '../../tides.layout'
import { useDayEntry } from '../day-page'
import { SurfaceTopBar } from '../surface-top-bar'
import { ComposeFlow } from './compose-flow'
import { ComposerSurface } from './composer-surface'
import { DaySurface } from './day-surface'
import { useAnchorPrewarm } from './hooks/use-anchor-prewarm'
import { useClosingLatch } from './hooks/use-closing-latch'
import { useDaySurface } from './hooks/use-day-surface'
import { useEntryFace } from './hooks/use-entry-face'
import { useEntryFlowMotion } from './hooks/use-entry-flow-motion'
import { useHardwareBack } from './hooks/use-hardware-back'
import { useKeptWordsHaze } from './hooks/use-kept-words-haze'
import { carryKeptWords } from './lib/carry-kept-words'
import { DIAL_STEP, type ComposerStep } from './lib/composer-seed'
import { type ResumingThread } from '../../lib/resuming-thread'
import { stylesFor } from './styles'
import { useTheme } from '@tides/ui/theme'

type EntryFlowProps = {
  open: boolean
  initialMood: number | null
  onClose: () => void
  onSave: (entry: Models.MoodEntry | null) => void
  onSafetyConcern?: () => void
  initialStep?: ComposerStep
  existing?: Models.MoodEntry | null
  timeOfDay?: TimeOfDay
  dayEntryId?: string | null
  safetyConcern?: boolean
  onOpenSupport?: () => void
  readOnly?: boolean
  resuming?: ResumingThread | null
}

export const EntryFlow = ({
  open,
  initialMood,
  onClose,
  onSave,
  onSafetyConcern,
  initialStep = 0,
  existing = null,
  timeOfDay = 'evening',
  dayEntryId = null,
  safetyConcern = false,
  onOpenSupport,
  readOnly = false,
  resuming = null,
}: EntryFlowProps) => {
  const { scheme } = useTheme()
  const styles = stylesFor(scheme)
  const t = useTranslate()
  const { user } = useAuth()
  const moodWords = MOOD_WORD_KEYS.map((key) => t(key))
  const routedEntryId = useClosingLatch(dayEntryId, open)
  const { face, setFace, restingFace, openCount } = useEntryFace({
    open,
    opensOnDay: routedEntryId !== null,
  })
  const surface = useDaySurface(open)
  const dayEntry = useDayEntry({
    entryId: surface.saved ? null : routedEntryId,
    known: surface.saved ?? (existing !== null && existing.id === routedEntryId ? existing : null),
  })
  useAnchorPrewarm({ open, existing })
  useKeptWordsHaze()
  const motion = useEntryFlowMotion(open)

  const dismiss = () => {
    Keyboard.dismiss()
    onClose()
  }

  useHardwareBack(open && motion.mounted && face !== 'moment' && dayEntry === null, dismiss)

  if (!motion.mounted) return null

  const handleSaved = (entry: Models.MoodEntry | null) => {
    Keyboard.dismiss()
    onSave(entry)
    if (entry === null) return
    surface.showSaved(entry)
    setFace('day')
  }

  const writableToday = !readOnly && dayEntry !== null && isSameLocalDay(dayEntry.capturedAt, new Date())
  const canAddWords = writableToday && dayEntry.reflection.trim().length === 0
  const canEditToday = writableToday && dayEntry.reflection.trim().length > 0

  const addWords = () => {
    if (!dayEntry) return
    surface.addWordsTo(dayEntry)
    setFace('moment')
  }

  const editToday = () => {
    if (!dayEntry) return
    surface.addWordsTo(dayEntry, null, DIAL_STEP)
    setFace('moment')
  }

  const continueWords = (kept: KeptWordsOnDay) => {
    if (!dayEntry) return
    surface.addWordsTo(dayEntry, carryKeptWords(dayEntry, kept, moodWords))
    setFace('moment')
  }

  const adding = surface.adding?.entry ?? null
  return (
    <View style={styles.root} pointerEvents={open ? 'auto' : 'none'}>
      <ComposerSurface
        timeOfDay={timeOfDay}
        openProgress={motion.openProgress}
        enters={face !== restingFace}
        phaseKey={face === 'day' ? 'day' : `compose:${openCount}:${adding?.id ?? 'entry'}`}
      >
        {face === 'moment' ? (
          <ComposeFlow
            key={`${openCount}:${adding?.id ?? 'entry'}`}
            existing={adding ?? existing}
            initialMood={initialMood}
            initialStep={surface.adding ? surface.adding.step : initialStep}
            joined={surface.adding?.joined ?? null}
            resuming={adding || existing ? null : resuming}
            onSaved={handleSaved}
            onClose={onClose}
            onSafetyConcern={onSafetyConcern}
          />
        ) : dayEntry ? (
          <DaySurface
            key={`${openCount}:${dayEntry.id}`}
            open={open}
            openProgress={motion.openProgress}
            readOnly={readOnly}
            entry={dayEntry}
            origin={surface.saved ? 'composer' : 'reopened'}
            safetyConcern={safetyConcern}
            onClose={onClose}
            onAddWords={canAddWords ? addWords : undefined}
            onEditToday={canEditToday ? editToday : undefined}
            onContinueWords={writableToday ? continueWords : undefined}
            onOpenSupport={onOpenSupport}
            afterThread={surface.saved && user ? <NotifyInvite userId={user.id} /> : undefined}
          />
        ) : (
          <SurfaceTopBar label={t('day.close')} onPress={onClose} />
        )}
      </ComposerSurface>
    </View>
  )
}
