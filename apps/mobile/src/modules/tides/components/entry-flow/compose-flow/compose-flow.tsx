import { useRef, useState } from 'react'
import { Keyboard, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { REFLECTION_MAX_LENGTH, type Models } from '@tides/models'
import { sizes } from '@tides/styleguide'
import { useHaze } from '../../../../../common/components'
import { hasFirstCheckinSaved } from '../../../../../core/services/prefs'
import { useTranslate } from '../../../../language'
import { formatPageDateLabel } from '../../../hooks/journey-date'
import { localDayKeyNow } from '../../../lib/daily-beats'
import { INTENSITY_KEYS, MOOD_WORD_COLOR_IDX, MOOD_WORD_KEYS } from '../../../tides.layout'
import { ContextCapsule } from '../../context-capsule'
import { SurfaceTopBar } from '../../surface-top-bar'
import { AccessoryBar } from '../accessory-bar'
import { EditDialFace } from '../edit-dial-face'
import { useAccessoryLift } from '../hooks/use-accessory-lift'
import { useBackgroundDraftKeep } from '../hooks/use-background-draft-keep'
import { useComposerDraft } from '../hooks/use-composer-draft'
import { useDraftDiscard } from '../hooks/use-draft-discard'
import { useComposerValues } from '../hooks/use-composer-values'
import { useDailyPrompt } from '../hooks/use-daily-prompt'
import { useEntryFlowPlace } from '../hooks/use-entry-flow-place'
import { useEntryFlowSave } from '../hooks/use-entry-flow-save'
import { useFullPageHaptic } from '../hooks/use-full-page-haptic'
import { useHardwareBack } from '../hooks/use-hardware-back'
import { useKeyboardEdge } from '../../../../../common/hooks/use-keyboard-edge'
import { IntensityFace } from '../intensity-face'
import { settleCarriedWords } from '../lib/composer-draft-store'
import {
  composerExitOf,
  DIAL_STEP,
  INTENSITY_STEP,
  WRITING_STEP,
  type ComposerStep,
} from '../lib/composer-seed'
import { pageRoomOf } from '../lib/page-room'
import { type JoinedPage } from '../../../lib/same-day-join'
import { type ResumingThread } from '../../../lib/resuming-thread'
import { VoiceModeControl, VoicePanel, useSaveAfterVoice, useVoiceEntry } from '../../voice-entry'
import { WritingFace } from '../writing-face'
import { styles } from './styles'
import { Button } from '@tides/ui'

type ComposeFlowProps = {
  existing: Models.MoodEntry | null
  initialMood: number | null
  initialStep: ComposerStep
  onSaved: (entry: Models.MoodEntry | null) => void
  onClose: () => void
  onSafetyConcern?: (() => void) | undefined
  withPlace?: boolean | undefined
  joined?: JoinedPage | null | undefined
  resuming?: ResumingThread | null | undefined
}

const NEUTRAL_COLOR_IDX = 2

export const ComposeFlow = ({
  existing,
  initialMood,
  initialStep,
  onSaved,
  onClose,
  onSafetyConcern,
  withPlace = true,
  joined = null,
  resuming = null,
}: ComposeFlowProps) => {
  const t = useTranslate()
  const haze = useHaze()
  const moodWords = MOOD_WORD_KEYS.map((key) => t(key))
  const intensityWords = INTENSITY_KEYS.map((key) => t(key))
  const { values, update, page, joinSameDay } = useComposerValues({ existing, initialMood, initialStep, moodWords, joined, resuming })
  const editing = page.entry !== null
  const attachedThread = editing ? null : values.resuming ?? null
  const savedEntryHadWords = page.entry !== null && page.entry.reflection.trim().length > 0
  const draft = useComposerDraft({ page, values })
  const discard = useDraftDiscard({ page, values, update, setHasDraft: draft.setHasDraft, clear: draft.clear })
  const save = useEntryFlowSave({
    existing: page.entry,
    carried: page.carried,
    resuming: attachedThread,
    onSave: (entry) => {
      draft.clear()
      settleCarriedWords(page.carried)
      onSaved(entry)
    },
    onSameDay: joinSameDay,
    onSetAside: (outcome) => {
      Keyboard.dismiss()
      draft.clear()
      if (outcome === 'nothing-new') {
        haze.show({ message: t('entry.day-closed.haze'), tone: 'whisper', dedupeKey: 'entry.day.closed' })
      }
      onClose()
    },
    onSafetyConcern,
    onError: () =>
      haze.show({
        message: t('entry.error.save.haze'),
        tone: 'unmet',
        dedupeKey: 'entry.save.failed',
        durationMs: 3800,
        throttleMs: 4000,
      }),
  })
  const place = useEntryFlowPlace(withPlace)
  const writing = values.step === WRITING_STEP
  const dailyPrompt = useDailyPrompt({ visible: writing, moodSlot: values.mood })
  const { keyboardHeight, keyboardMs } = useKeyboardEdge('leading')
  const voice = useVoiceEntry({ note: values.note, onChangeNote: (note) => update({ note }) })
  const speaking = writing && voice.panel !== null && voice.mode === 'speak'
  const [panelHeight, setPanelHeight] = useState<number>(sizes.voice.zoneMinHeight)
  const [focusToken, setFocusToken] = useState(0)
  const { lift, barStyle, regionStyle } = useAccessoryLift({
    keyboardHeight: speaking ? panelHeight : keyboardHeight,
    keyboardMs,
  })
  const changeVoiceMode = (next: 'write' | 'speak') => {
    voice.changeMode(next)
    if (next === 'write') setFocusToken((token) => token + 1)
  }
  const room = pageRoomOf(values.note.length, REFLECTION_MAX_LENGTH)
  useFullPageHaptic(room)

  const exit = composerExitOf({ editing, values, baseline: page.baseline, hasDraft: draft.hasDraft })
  const submittedDayKey = useRef<string | undefined>(undefined)
  const backgroundDraft = useBackgroundDraftKeep({
    exit,
    keep: () => draft.keep({ committing: save.isPending, submittedDayKey: submittedDayKey.current }),
  })

  const commit = () => {
    submittedDayKey.current = localDayKeyNow()
    void save.commit({
      intensity: values.intensity,
      moodWord: values.mood !== null ? (moodWords[values.mood] ?? '') : '',
      moodSlot: values.mood ?? undefined,
      note: values.note,
    })
  }

  const saveAfterVoice = useSaveAfterVoice({
    status: voice.panel?.state.status ?? null,
    overflowed: voice.panel?.overflowed ?? false,
    stopListening: () => voice.panel?.stop(),
    commit,
  })
  const saving = save.isPending || saveAfterVoice.waiting

  const dismiss = () => {
    if (saving) return
    Keyboard.dismiss()
    discard.settle()
    if (exit === 'keep') draft.keep()
    else if (!editing || backgroundDraft.wasKeptOnBackground()) draft.clear()
    save.resetError()
    onClose()
  }

  useHardwareBack(true, dismiss)

  const capsuleMood = values.step === DIAL_STEP ? null : values.mood
  const placeInView = withPlace && writing && !editing

  return (
    <View style={styles.flow}>
      <SurfaceTopBar
        label={t(exit === 'keep' ? 'entry.action.keep-draft' : 'entry.compose.close')}
        onPress={dismiss}
        disabled={saving}
        trailing={formatPageDateLabel(new Date(), t, false)}
      />

      {capsuleMood !== null ? (
        <View style={styles.capsule}>
          <ContextCapsule
            moodColorIdx={MOOD_WORD_COLOR_IDX[capsuleMood] ?? NEUTRAL_COLOR_IDX}
            moodWord={moodWords[capsuleMood] ?? ''}
            intensityWord={writing ? (intensityWords[values.intensity] ?? null) : null}
            place={placeInView ? place.place : null}
            placePending={placeInView && place.pending}
            canAskPlace={placeInView && place.canAsk}
            onAskPlace={place.ask}
            onPressMood={writing ? () => update({ step: INTENSITY_STEP }) : undefined}
          />
        </View>
      ) : null}

      <Animated.View style={[styles.face, regionStyle]}>
        {values.step === DIAL_STEP ? (
          <EditDialFace
            moodWords={moodWords}
            mood={values.mood}
            onChange={(mood) => update({ mood })}
            onHoldComplete={() => update({ step: INTENSITY_STEP })}
          />
        ) : null}
        {values.step === INTENSITY_STEP ? (
          <IntensityFace
            value={values.intensity}
            onChange={(intensity) => update({ intensity })}
            labels={intensityWords}
          />
        ) : null}
        {writing ? (
          <WritingFace
            note={values.note}
            onChangeNote={(note) => update({ note })}
            placeholder={hasFirstCheckinSaved() ? dailyPrompt : t('entry.compose.placeholder.first')}
            onDiscardDraft={draft.hasDraft ? discard.discard : null}
            onUndoDiscard={discard.undoable ? discard.undo : null}
            joined={page.joined}
            resuming={attachedThread}
            onDetachThread={save.isPending ? undefined : () => update({ resuming: null })}
            room={room}
            editNotes={{ warning: savedEntryHadWords, keptLocally: editing && save.showError }}
            voice={{
              focusToken,
              onTapPage: () => speaking && changeVoiceMode('write'),
            }}
          />
        ) : null}
      </Animated.View>

      {values.step === DIAL_STEP ? null : (
        <AccessoryBar
          barStyle={barStyle}
          lift={lift}
          micSlot={writing && voice.panel !== null && !saving ? <VoiceModeControl mode={voice.mode} onChange={changeVoiceMode} /> : undefined}
        >
          {writing ? (
            <Button
              label={t(saving ? 'entry.action.saving' : 'entry.action.save')}
              variant={values.note.trim().length > 0 ? 'primary' : 'secondary'}
              disabled={room === 'over'}
              loading={saving}
              onPress={saveAfterVoice.save}
            />
          ) : (
            <Button label={t('entry.action.continue')} onPress={() => update({ step: WRITING_STEP })} />
          )}
        </AccessoryBar>
      )}

      {speaking && voice.panel !== null ? <VoicePanel panel={voice.panel} onHeight={setPanelHeight} /> : null}
    </View>
  )
}
