import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { REFLECTION_MAX_LENGTH, type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
  firstSaved: true,
  place: { label: 'Palma', source: 'live', freshness: 'fresh' } as { label: string; source: string; freshness: string } | null,
  saveCommit: vi.fn(async () => {}),
  saveArgs: null as {
    existing: Models.MoodEntry | null
    resuming?: { threadId: string; label: string } | null | undefined
    onSave: (entry: Models.MoodEntry | null) => void
    onSameDay: (entry: Models.MoodEntry) => void
  } | null,
  isPending: false,
  showError: false,
  backHandler: null as (() => boolean) | null,
  canAskPlace: false,
  placePending: false,
}))

vi.mock('@tides/ui', () => ({
  Button: (props: Record<string, unknown>) => createElement('Button', props),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    StyleSheet: { create: (styles: unknown) => styles },
    Keyboard: { dismiss: () => {} },
    BackHandler: {
      addEventListener: (_event: string, handler: () => boolean) => {
        mocks.backHandler = handler
        return { remove: () => { mocks.backHandler = null } }
      },
    },
    AppState: { addEventListener: () => ({ remove: () => {} }) },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../../common/components', () => ({  useHaze: () => ({ show: () => {} }),
}))

vi.mock('../../../../../core/services/prefs', () => ({
  hasFirstCheckinSaved: () => mocks.firstSaved,
}))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => mocks.storage.get(key) ?? null,
    setItem: async (key: string, value: string) => { mocks.storage.set(key, value) },
    removeItem: async (key: string) => { mocks.storage.delete(key) },
  },
}))

vi.mock('../../../../../core/services/cache/encrypted-storage', () => ({
  isEncryptedBlob: () => true,
  readEncryptedItem: (storage: { getItem: (key: string) => Promise<string | null> }, key: string) =>
    storage.getItem(key),
  writeEncryptedItem: (storage: { setItem: (key: string, value: string) => Promise<void> }, key: string, value: string) =>
    storage.setItem(key, value),
}))

vi.mock('../../../../../core/services/cache', async () => import('../../../../../core/services/cache/persisted-edit-drafts'))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../../hooks/journey-date', () => ({
  formatPageDateLabel: () => 'mié · 21 oct',
}))

vi.mock('../../../tides.layout', () => ({
  INTENSITY_KEYS: ['i0', 'i1', 'i2', 'i3', 'i4'],
  MOOD_WORD_COLOR_IDX: [4, 3, 2, 0, 1],
  MOOD_WORD_KEYS: ['A gusto', 'Bien', 'Neutro', 'Bajo', 'Mal'],
  moodWordIndexFromDescriptor: () => null,
}))

vi.mock('../../context-capsule', () => ({
  ContextCapsule: (props: Record<string, unknown>) => createElement('ContextCapsule', props),
}))

vi.mock('../../surface-top-bar', () => ({
  SurfaceTopBar: (props: Record<string, unknown>) => createElement('SurfaceTopBar', props),
}))

const voiceMocks = vi.hoisted(() => ({
  panel: null as unknown,
  mode: 'write' as 'write' | 'speak',
  changeMode: vi.fn(),
}))

vi.mock('../../voice-entry', async () => ({
  useSaveAfterVoice: (await vi.importActual<typeof import('../../voice-entry/hooks/use-save-after-voice')>('../../voice-entry/hooks/use-save-after-voice')).useSaveAfterVoice,
  useVoiceEntry: () => ({ panel: voiceMocks.panel, mode: voiceMocks.mode, changeMode: voiceMocks.changeMode }),
  VoiceModeControl: (props: Record<string, unknown>) => createElement('VoiceModeControl', props),
  VoicePanel: (props: Record<string, unknown>) => createElement('VoicePanel', props),
}))

vi.mock('../accessory-bar', () => ({
  AccessoryBar: (props: Record<string, unknown>) =>
    createElement('AccessoryBar', props, (props as { micSlot?: unknown }).micSlot as never, (props as { children?: unknown }).children as never),
}))

vi.mock('../edit-dial-face', () => ({
  EditDialFace: (props: Record<string, unknown>) => createElement('EditDialFace', props),
}))

vi.mock('../intensity-face', () => ({
  IntensityFace: (props: Record<string, unknown>) => createElement('IntensityFace', props),
}))

vi.mock('../writing-face', () => ({
  WritingFace: (props: Record<string, unknown>) => createElement('WritingFace', props),
}))

vi.mock('../hooks/use-accessory-lift', () => ({
  useAccessoryLift: () => ({ lift: 40, barStyle: {}, regionStyle: {} }),
}))

vi.mock('../hooks/use-daily-prompt', () => ({
  useDailyPrompt: () => 'How are your shoulders right now?',
}))

vi.mock('../hooks/use-entry-flow-place', () => ({
  useEntryFlowPlace: () => ({
    place: mocks.place,
    canAsk: mocks.canAskPlace,
    ask: () => {},
    pending: mocks.placePending,
  }),
}))

vi.mock('../hooks/use-entry-flow-save', () => ({
  useEntryFlowSave: (args: NonNullable<typeof mocks.saveArgs>) => {
    mocks.saveArgs = args
    return { commit: mocks.saveCommit, isPending: mocks.isPending, showError: mocks.showError, resetError: () => {} }
  },
}))

vi.mock('../hooks/use-full-page-haptic', () => ({
  useFullPageHaptic: () => {},
}))

vi.mock('../../../../../common/hooks/use-keyboard-edge', () => ({
  useKeyboardEdge: () => ({ keyboardHeight: 0, keyboardMs: 300 }),
}))

import { setPersistedCacheUserId } from '../../../../../core/services/cache/persisted-cache-core'
import { entryEditDraftCache } from '../../../../../core/services/cache/persisted-edit-drafts'
import { ComposeFlow } from './compose-flow'
import { type ResumingThread } from '../../../lib/resuming-thread'

const ENTRY: Models.MoodEntry = {
  id: 'entry-1', userId: 'u1', intensity: 3, moodSlot: 1,
  descriptor: 'Bien', reflection: 'the sea',
  capturedAt: '2026-08-14T12:00:00.000Z', createdAt: '2026-08-14T12:00:00.000Z',
  updatedAt: '2026-08-14T12:00:00.000Z', weather: null, moonPhase: null,
}

type FlowProps = {
  existing?: Models.MoodEntry | null
  initialStep?: 0 | 1 | 2
  onSaved?: (entry: Models.MoodEntry | null) => void
  onClose?: () => void
  withPlace?: boolean
  resuming?: ResumingThread
}

const render = ({ existing = null, initialStep = 0, onSaved = () => {}, onClose = () => {}, withPlace, resuming }: FlowProps = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ComposeFlow, { existing, initialMood: 0, initialStep, onSaved, onClose, withPlace, resuming }),
    )
  })
  return renderer
}

const only = (renderer: TestRenderer.ReactTestRenderer, type: string) =>
  renderer.root.findByType(type as never)

const count = (renderer: TestRenderer.ReactTestRenderer, type: string) =>
  renderer.root.findAllByType(type as never).length

const toWriting = (renderer: TestRenderer.ReactTestRenderer) => {
  act(() => { only(renderer, 'Button').props.onPress() })
}

const type = (renderer: TestRenderer.ReactTestRenderer, note: string) => {
  act(() => { only(renderer, 'WritingFace').props.onChangeNote(note) })
}

const TODAY = new Date('2026-10-25T12:00:00.000Z')
const TOMORROW = new Date('2026-10-26T12:00:00.000Z')

const onDay = (day: Date) => vi.setSystemTime(day)

const leaveWordsForLater = (note: string, existing: Models.MoodEntry | null = null) => {
  const renderer = render({ existing, initialStep: existing ? 2 : 0 })
  if (!existing) toWriting(renderer)
  type(renderer, note)
  act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
  act(() => renderer.unmount())
}

const reopenedPage = (existing: Models.MoodEntry | null = null) => {
  const renderer = render({ existing, initialStep: existing ? 2 : 0 })
  if (!existing) toWriting(renderer)
  return only(renderer, 'WritingFace').props as { note: string; onDiscardDraft: (() => void) | null }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  onDay(TODAY)
  setPersistedCacheUserId('user-1')
  entryEditDraftCache.clear()
  mocks.storage.clear()
  mocks.firstSaved = true
  mocks.place = { label: 'Palma', source: 'live', freshness: 'fresh' }
  mocks.saveCommit.mockClear()
  mocks.isPending = false
  mocks.showError = false
  mocks.backHandler = null
  mocks.canAskPlace = false
  mocks.placePending = false
  voiceMocks.panel = null
  voiceMocks.mode = 'write'
  voiceMocks.changeMode.mockReset()
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[ComposeFlow] Speak', () => {
  const speakingPanel = { state: { status: 'done', text: 'x', error: null, canRetry: false, reachedLimit: false } }

  it('Given Speak unavailable, should draw no control and no panel', () => {
    const renderer = render()
    toWriting(renderer)

    expect(count(renderer, 'VoiceModeControl')).toBe(0)
    expect(count(renderer, 'VoicePanel')).toBe(0)
  })

  it('Given Speak chosen and the text tapped after a transcription, should go through the Write transition', () => {
    voiceMocks.panel = speakingPanel
    voiceMocks.mode = 'speak'
    const renderer = render()
    toWriting(renderer)

    expect(count(renderer, 'VoicePanel')).toBe(1)
    act(() => { only(renderer, 'WritingFace').props.voice.onTapPage() })
    expect(voiceMocks.changeMode).toHaveBeenCalledWith('write')
  })

  it('Given Write chosen, should leave a focus on the page alone', () => {
    voiceMocks.panel = speakingPanel
    voiceMocks.mode = 'write'
    const renderer = render()
    toWriting(renderer)
    act(() => { only(renderer, 'WritingFace').props.voice.onTapPage() })

    expect(voiceMocks.changeMode).not.toHaveBeenCalled()
    expect(count(renderer, 'VoicePanel')).toBe(0)
  })

  it('Given a save in flight, should hide the mode control', () => {
    voiceMocks.panel = { ...speakingPanel, state: { ...speakingPanel.state, status: 'listening' } }
    const renderer = render()
    toWriting(renderer)
    expect(count(renderer, 'VoiceModeControl')).toBe(1)

    mocks.isPending = true
    const saving = render()
    toWriting(saving)
    expect(count(saving, 'VoiceModeControl')).toBe(0)
  })

  const voicePanelAt = (status: string, stop: () => void, text = '') => ({
    ...speakingPanel,
    state: { ...speakingPanel.state, status, text },
    stop,
  })

  it('Given Save pressed while the phone is still listening, should stop listening, show it is saving, and save the spoken words once they land', () => {
    const stop = vi.fn()
    voiceMocks.mode = 'speak'
    voiceMocks.panel = voicePanelAt('listening', stop, 'hoy me siento tranquilo')
    const renderer = render()
    toWriting(renderer)
    type(renderer, 'Barrí el pasillo.')

    expect(only(renderer, 'Button').props.disabled).toBe(false)
    act(() => { only(renderer, 'Button').props.onPress() })

    expect(stop).toHaveBeenCalledTimes(1)
    expect(mocks.saveCommit).not.toHaveBeenCalled()
    expect(only(renderer, 'Button').props).toMatchObject({ loading: true, label: 'entry.action.saving' })

    act(() => {
      voiceMocks.panel = voicePanelAt('done', stop, 'hoy me siento tranquilo')
      only(renderer, 'WritingFace').props.onChangeNote('Barrí el pasillo. hoy me siento tranquilo')
    })

    expect(mocks.saveCommit).toHaveBeenCalledTimes(1)
    expect(mocks.saveCommit).toHaveBeenCalledWith(expect.objectContaining({ note: 'Barrí el pasillo. hoy me siento tranquilo' }))
  })

  it('Given Save pressed while the cloud is still writing it out, should wait for the transcript without stopping anything, then save it', () => {
    const stop = vi.fn()
    voiceMocks.mode = 'speak'
    voiceMocks.panel = { ...voicePanelAt('transcribing', stop) }
    const renderer = render()
    toWriting(renderer)

    act(() => { only(renderer, 'Button').props.onPress() })
    expect(stop).not.toHaveBeenCalled()
    expect(mocks.saveCommit).not.toHaveBeenCalled()

    act(() => {
      voiceMocks.panel = { ...voicePanelAt('done', stop, 'hoy fue un buen día') }
      only(renderer, 'WritingFace').props.onChangeNote('hoy fue un buen día')
    })

    expect(mocks.saveCommit).toHaveBeenCalledWith(expect.objectContaining({ note: 'hoy fue un buen día' }))
  })

  it('Given Save pressed while listening and the voice then failing, should not save, so the voice notice can say why', () => {
    const stop = vi.fn()
    voiceMocks.mode = 'speak'
    voiceMocks.panel = voicePanelAt('transcribing', stop)
    const renderer = render()
    toWriting(renderer)

    act(() => { only(renderer, 'Button').props.onPress() })
    act(() => {
      voiceMocks.panel = { ...voicePanelAt('error', stop), state: { status: 'error', text: '', error: 'provider', canRetry: true, reachedLimit: false } }
      type(renderer, '')
    })

    expect(mocks.saveCommit).not.toHaveBeenCalled()
    expect(only(renderer, 'Button').props).toMatchObject({ loading: false, label: 'entry.action.save' })
  })

  it('Given Save pressed while listening, should hold the close word and ignore close and Android Back until the words land, then save them', () => {
    const stop = vi.fn()
    const onClose = vi.fn()
    voiceMocks.mode = 'speak'
    voiceMocks.panel = voicePanelAt('listening', stop, 'hoy me siento tranquilo')
    const renderer = render({ onClose })
    toWriting(renderer)
    type(renderer, 'Barrí el pasillo.')

    act(() => { only(renderer, 'Button').props.onPress() })
    expect(only(renderer, 'SurfaceTopBar').props.disabled).toBe(true)

    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => { mocks.backHandler?.() })
    expect(onClose).not.toHaveBeenCalled()
    expect(only(renderer, 'WritingFace').props.note).toBe('Barrí el pasillo.')

    act(() => {
      voiceMocks.panel = voicePanelAt('done', stop, 'hoy me siento tranquilo')
      only(renderer, 'WritingFace').props.onChangeNote('Barrí el pasillo. hoy me siento tranquilo')
    })

    expect(mocks.saveCommit).toHaveBeenCalledWith(expect.objectContaining({ note: 'Barrí el pasillo. hoy me siento tranquilo' }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('Given a queued save dropped by a voice error, should let the person close again with the words kept for later', () => {
    const stop = vi.fn()
    const onClose = vi.fn()
    voiceMocks.mode = 'speak'
    voiceMocks.panel = voicePanelAt('listening', stop)
    const renderer = render({ onClose })
    toWriting(renderer)
    type(renderer, 'Barrí el pasillo.')

    act(() => { only(renderer, 'Button').props.onPress() })
    act(() => {
      voiceMocks.panel = { ...voicePanelAt('error', stop), state: { status: 'error', text: '', error: 'provider', canRetry: false, reachedLimit: false } }
      type(renderer, 'Barrí el pasillo.')
    })

    expect(only(renderer, 'SurfaceTopBar').props.disabled).toBe(false)
    act(() => { mocks.backHandler?.() })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(reopenedPage().note).toBe('Barrí el pasillo.')
  })

  it.each(['speak', 'write'] as const)('Given a dictation that ran past the page limit in %s mode, should show the whole page as over and keep Save from saving it', (mode) => {
    voiceMocks.mode = mode
    voiceMocks.panel = { ...voicePanelAt('done', vi.fn(), 'hola mundo entero'), overflowed: true }
    const renderer = render()
    toWriting(renderer)
    const spokenPastLimit = `${'x'.repeat(REFLECTION_MAX_LENGTH - 5)} hola mundo entero`
    type(renderer, spokenPastLimit)

    expect(only(renderer, 'WritingFace').props).toMatchObject({ note: spokenPastLimit, room: 'over' })
    expect(only(renderer, 'Button').props.disabled).toBe(true)
    expect(count(renderer, 'VoicePanel')).toBe(mode === 'speak' ? 1 : 0)
    expect(mocks.saveCommit).not.toHaveBeenCalled()
  })

  it('Given Save pressed with the voice at rest, should save at once', () => {
    voiceMocks.mode = 'speak'
    voiceMocks.panel = voicePanelAt('done', vi.fn(), 'x')
    const renderer = render()
    toWriting(renderer)
    type(renderer, 'x')

    act(() => { only(renderer, 'Button').props.onPress() })

    expect(mocks.saveCommit).toHaveBeenCalledWith(expect.objectContaining({ note: 'x' }))
  })
})

describe('[ComposeFlow] the new entry', () => {
  const resuming = { threadId: 't1', label: 'las actas', sourceEntryId: 'source-1' }

  it('passes the attachment to writing and saving, then detaches without changing any words', () => {
    const renderer = render({ resuming })
    toWriting(renderer)
    type(renderer, 'He hablado con Marta.')
    expect(only(renderer, 'WritingFace').props.resuming).toEqual(resuming)
    expect(mocks.saveArgs?.resuming).toEqual(resuming)

    act(() => only(renderer, 'WritingFace').props.onDetachThread())

    expect(only(renderer, 'WritingFace').props).toMatchObject({ resuming: null, note: 'He hablado con Marta.' })
    expect(mocks.saveArgs?.resuming).toBeNull()
    act(() => only(renderer, 'Button').props.onPress())
    expect(mocks.saveCommit).toHaveBeenCalledWith(expect.objectContaining({ note: 'He hablado con Marta.' }))
  })

  it('holds quitar while the same saving signal holds the accessory commit', () => {
    mocks.isPending = true
    const renderer = render({ resuming })
    toWriting(renderer)
    expect(only(renderer, 'Button').props.loading).toBe(true)
    expect(only(renderer, 'WritingFace').props.onDetachThread).toBeUndefined()
  })

  it('restores the attached draft without another thread passed in', () => {
    const renderer = render({ resuming })
    toWriting(renderer)
    type(renderer, 'He hablado con Marta.')
    act(() => only(renderer, 'SurfaceTopBar').props.onPress())
    act(() => renderer.unmount())

    const reopened = render()
    expect(only(reopened, 'WritingFace').props).toMatchObject({ resuming, note: 'He hablado con Marta.' })
    expect(mocks.saveArgs?.resuming).toEqual(resuming)
  })

  it('keeps a detached draft detached even when the next hold carries the same thread', () => {
    const renderer = render({ resuming })
    toWriting(renderer)
    type(renderer, 'He hablado con Marta.')
    act(() => only(renderer, 'WritingFace').props.onDetachThread())
    act(() => only(renderer, 'SurfaceTopBar').props.onPress())
    act(() => renderer.unmount())

    const reopened = render({ resuming })
    expect(only(reopened, 'WritingFace').props).toMatchObject({ resuming: null, note: 'He hablado con Marta.' })
    expect(mocks.saveArgs?.resuming).toBeNull()
  })

  it('does not attach a thread to an edit or a same-day join', () => {
    const edit = render({ existing: ENTRY, initialStep: 2, resuming })
    expect(only(edit, 'WritingFace').props.resuming).toBeNull()
    expect(mocks.saveArgs?.resuming).toBeNull()
    act(() => edit.unmount())

    const renderer = render({ resuming })
    toWriting(renderer)
    type(renderer, 'New words.')
    act(() => mocks.saveArgs?.onSameDay(ENTRY))
    expect(only(renderer, 'WritingFace').props.resuming).toBeNull()
    expect(only(renderer, 'WritingFace').props.note).toContain('New words.')
    expect(mocks.saveArgs?.resuming).toBeNull()
  })
  it('Given a new entry, should open on intensity with the mood alone in the capsule and Continue on the bar', () => {
    const renderer = render()

    expect(count(renderer, 'IntensityFace')).toBe(1)
    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ moodWord: 'A gusto', intensityWord: null, place: null })
    expect(only(renderer, 'Button').props.label).toBe('entry.action.continue')
  })

  it('Given Continue, should turn to the writing page with the intensity and the place in the capsule', () => {
    const renderer = render()

    toWriting(renderer)

    expect(count(renderer, 'WritingFace')).toBe(1)
    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ intensityWord: 'i2', place: mocks.place })
  })

  it('Given the flow opened without a place, should keep the place out of the capsule and never offer to ask', () => {
    const renderer = render({ withPlace: false })

    toWriting(renderer)

    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ place: null, canAskPlace: false })
  })

  it('Given the place can be asked about, should offer the ask on the writing page only', () => {
    mocks.place = null
    mocks.canAskPlace = true
    const renderer = render()

    expect(only(renderer, 'ContextCapsule').props.canAskPlace).toBe(false)
    toWriting(renderer)
    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ place: null, canAskPlace: true })
  })

  it('Given the place is still being read, should hold the place half on the writing page only', () => {
    mocks.place = null
    mocks.placePending = true
    const renderer = render()

    expect(only(renderer, 'ContextCapsule').props.placePending).toBe(false)
    toWriting(renderer)
    expect(only(renderer, 'ContextCapsule').props.placePending).toBe(true)
  })

  it('Given an edit of a saved entry, should never ask about the place or hold room for it', () => {
    mocks.canAskPlace = true
    mocks.placePending = true
    const renderer = render({ existing: ENTRY, initialStep: 2 })

    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ place: null, placePending: false, canAskPlace: false })
  })

  it('Given the onboarding page without a place, should never ask about the place or hold room for it', () => {
    mocks.canAskPlace = true
    mocks.placePending = true
    const renderer = render({ withPlace: false })
    toWriting(renderer)

    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ place: null, placePending: false, canAskPlace: false })
  })

  it('Given the mood in the capsule is tapped on the writing page, should go back to intensity', () => {
    const renderer = render()
    toWriting(renderer)

    act(() => { only(renderer, 'ContextCapsule').props.onPressMood() })

    expect(count(renderer, 'IntensityFace')).toBe(1)
  })

  it("Given the person's first entry, should invite with the first-entry line instead of the day's prompt", () => {
    mocks.firstSaved = false
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'WritingFace').props.placeholder).toBe('entry.compose.placeholder.first')
  })

  it("Given an entry after the first, should invite with the day's prompt", () => {
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'WritingFace').props.placeholder).toBe('How are your shoulders right now?')
  })

  it('Given an empty page, should keep Save quiet and raise it once words are written', () => {
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'Button').props).toMatchObject({ label: 'entry.action.save', variant: 'secondary' })
    type(renderer, 'the sea at noon')
    expect(only(renderer, 'Button').props.variant).toBe('primary')
  })

  it('Given Save, should send the mood word, its slot, the intensity and the words', () => {
    const renderer = render()
    toWriting(renderer)
    type(renderer, 'the sea at noon')

    act(() => { only(renderer, 'Button').props.onPress() })

    expect(mocks.saveCommit).toHaveBeenCalledWith({ intensity: 2, moodWord: 'A gusto', moodSlot: 0, note: 'the sea at noon' })
  })

  it('Given the save in flight, should name the work and hold the close word', () => {
    mocks.isPending = true
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'Button').props).toMatchObject({ label: 'entry.action.saving', loading: true })
    expect(only(renderer, 'SurfaceTopBar').props.disabled).toBe(true)
  })

  it('Given the save lands, should clear the draft and hand the entry on', () => {
    leaveWordsForLater('half a thought')
    const onSaved = vi.fn()
    const renderer = render({ onSaved })

    act(() => { mocks.saveArgs?.onSave(ENTRY) })
    act(() => renderer.unmount())

    expect(onSaved).toHaveBeenCalledWith(ENTRY)
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given the page nears its limit, should tell the writing face so it can say so in words', () => {
    const renderer = render()
    toWriting(renderer)

    type(renderer, 'a'.repeat(REFLECTION_MAX_LENGTH))

    expect(only(renderer, 'WritingFace').props.room).toBe('full')
  })
})

describe('[ComposeFlow] editing today\'s entry', () => {
  it('Given the dial step of an edit, should hide the capsule and the bar until the mood is held', () => {
    const renderer = render({ existing: ENTRY, initialStep: 0 })

    expect(count(renderer, 'EditDialFace')).toBe(1)
    expect(count(renderer, 'ContextCapsule')).toBe(0)
    expect(count(renderer, 'AccessoryBar')).toBe(0)

    act(() => { only(renderer, 'EditDialFace').props.onHoldComplete() })
    expect(count(renderer, 'IntensityFace')).toBe(1)
  })

  it('Given an edit on the writing page, should leave the place out of the capsule and warn the words replace the old ones', () => {
    const renderer = render({ existing: ENTRY, initialStep: 2 })

    expect(only(renderer, 'ContextCapsule').props.place).toBeNull()
    expect(only(renderer, 'WritingFace').props.editNotes).toEqual({ warning: true, keptLocally: false })
  })

  it('Given an edit of an entry that already had words, should warn that its reading stays the same', () => {
    const renderer = render({ existing: ENTRY, initialStep: 2 })

    expect(only(renderer, 'WritingFace').props.editNotes.warning).toBe(true)
  })

  it('Given an edit of a mood-only entry, should not warn because its first words earn a new reading', () => {
    const renderer = render({ existing: { ...ENTRY, reflection: '' }, initialStep: 2 })

    expect(only(renderer, 'WritingFace').props.editNotes.warning).toBe(false)
  })

  it('Given an unchanged edit, should close without keeping a draft', () => {
    const renderer = render({ existing: ENTRY, initialStep: 2 })

    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => renderer.unmount())

    expect(reopenedPage(ENTRY)).toMatchObject({ note: 'the sea', onDiscardDraft: null })
  })

  it('Given a changed edit, should keep it under the entry, apart from a new entry', () => {
    leaveWordsForLater('the sea, later', ENTRY)

    expect(reopenedPage(ENTRY).note).toBe('the sea, later')
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given a changed edit left for later yesterday, should still bring it back today', () => {
    onDay(TODAY)
    leaveWordsForLater('the sea, later', ENTRY)

    onDay(TOMORROW)

    expect(reopenedPage(ENTRY).note).toBe('the sea, later')
  })
})
