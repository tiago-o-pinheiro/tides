import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

type SaveArgs = {
  existing: Models.MoodEntry | null
  onSave: (entry: Models.MoodEntry | null) => void
  onSameDay: (entry: Models.MoodEntry) => void
  onSetAside?: (outcome: 'kept' | 'nothing-new') => void
}

const mocks = vi.hoisted(() => ({
  storage: new Map<string, string>(),
  saveCommit: vi.fn(async () => {}),
  saveArgs: null as SaveArgs | null,
  isPending: false,
  appStateListeners: new Set<(state: string) => void>(),
  discardKeptWords: vi.fn(async (_ids: readonly string[]) => true),
  keepWordsAside: vi.fn(async (_words: unknown) => true),
  hazeShow: vi.fn(),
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
    BackHandler: { addEventListener: () => ({ remove: () => {} }) },
    AppState: {
      addEventListener: (_event: string, listener: (state: string) => void) => {
        mocks.appStateListeners.add(listener)
        return { remove: () => { mocks.appStateListeners.delete(listener) } }
      },
    },
  }
})

vi.mock('react-native-reanimated', () => ({
  default: {
    View: (props: Record<string, unknown>) =>
      createElement('AnimatedView', props, (props as { children?: unknown }).children as never),
  },
  Easing: { bezier: () => (t: number) => t },
}))

vi.mock('../../../../../common/components', () => ({  useHaze: () => ({ show: mocks.hazeShow }),
}))

vi.mock('../../../../../core/services/prefs', () => ({
  hasFirstCheckinSaved: () => true,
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

vi.mock('../../../../../core/services/cache', async () => ({
  ...(await import('../../../../../core/services/cache/persisted-edit-drafts')),
  getPersistedCacheUserId: () => 'user-1',
  discardKeptWords: (ids: readonly string[]) => mocks.discardKeptWords(ids),
  keepWordsAside: (words: unknown) => mocks.keepWordsAside(words),
}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../../hooks/journey-date', () => ({
  formatPageDateLabel: () => 'dom · 25 oct',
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
  VoiceModeControl: () => null,
  VoicePanel: () => null,
}))

vi.mock('../accessory-bar', () => ({
  AccessoryBar: (props: Record<string, unknown>) =>
    createElement('AccessoryBar', props, (props as { children?: unknown }).children as never),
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
  useEntryFlowPlace: () => ({ place: null, canAsk: false, ask: () => {}, pending: false }),
}))

vi.mock('../hooks/use-entry-flow-save', () => ({
  useEntryFlowSave: (args: SaveArgs) => {
    mocks.saveArgs = args
    return { commit: mocks.saveCommit, isPending: mocks.isPending, showError: false, resetError: () => {} }
  },
}))

vi.mock('../hooks/use-full-page-haptic', () => ({
  useFullPageHaptic: () => {},
}))

vi.mock('../../../../../common/hooks/use-keyboard-edge', () => ({
  useKeyboardEdge: () => ({ keyboardHeight: 0, keyboardMs: 300 }),
}))

import { setPersistedCacheUserId } from '../../../../../core/services/cache/persisted-cache-core'
import {
  entryEditDraftCache,
  keepEntryEditDraft,
  readNewEntryDraft,
} from '../../../../../core/services/cache/persisted-edit-drafts'
import { ComposeFlow } from './compose-flow'

const YESTERDAY_ENTRY: Models.MoodEntry = {
  id: 'entry-yesterday', userId: 'user-1', intensity: 3, moodSlot: 1,
  descriptor: 'Bien', reflection: 'Lo que guardé anoche.',
  capturedAt: '2026-10-24T21:50:00.000Z', createdAt: '2026-10-24T21:50:00.000Z',
  updatedAt: '2026-10-24T21:50:00.000Z', weather: null, moonPhase: null,
}

const TODAY_ENTRY: Models.MoodEntry = {
  ...YESTERDAY_ENTRY,
  id: 'entry-today',
  reflection: 'Ya guardado desde el otro teléfono.',
  capturedAt: '2026-10-25T08:00:00.000Z',
  createdAt: '2026-10-25T08:00:00.000Z',
  updatedAt: '2026-10-25T08:00:00.000Z',
}

type FlowProps = {
  existing?: Models.MoodEntry | null
  initialMood?: number | null
  initialStep?: 0 | 1 | 2
  onClose?: () => void
}

const flowElement = ({ existing = null, initialMood = 0, initialStep = existing ? 2 : 1, onClose = () => {} }: FlowProps) =>
  createElement(ComposeFlow, { existing, initialMood, initialStep, onSaved: () => {}, onClose })

const render = (props: FlowProps = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(flowElement(props))
  })
  return renderer
}

const only = (renderer: TestRenderer.ReactTestRenderer, type: string) =>
  renderer.root.findByType(type as never)

const toWriting = (renderer: TestRenderer.ReactTestRenderer) => {
  act(() => { only(renderer, 'Button').props.onPress() })
}

const type = (renderer: TestRenderer.ReactTestRenderer, note: string) => {
  act(() => { only(renderer, 'WritingFace').props.onChangeNote(note) })
}

const close = (renderer: TestRenderer.ReactTestRenderer) => {
  act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
  act(() => renderer.unmount())
}

const goToBackground = () => {
  act(() => { mocks.appStateListeners.forEach((listener) => listener('background')) })
}

const settleWrites = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-25T12:00:00.000Z'))
  setPersistedCacheUserId('user-1')
  entryEditDraftCache.clear()
  mocks.storage.clear()
  mocks.appStateListeners.clear()
  mocks.saveCommit.mockClear()
  mocks.discardKeptWords.mockClear()
  mocks.keepWordsAside.mockClear()
  mocks.hazeShow.mockClear()
  mocks.isPending = false
  mocks.saveArgs = null
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[ComposeFlow] an edit that stays open past midnight', () => {
  it("Given the composer opened on yesterday's entry and the shell then hands it no entry, should still save onto yesterday's entry and never as a new one", () => {
    vi.setSystemTime(new Date('2026-10-24T21:55:00.000Z'))
    const renderer = render({ existing: YESTERDAY_ENTRY })
    type(renderer, `${YESTERDAY_ENTRY.reflection}\n\nY lo que escribí después de medianoche.`)

    vi.setSystemTime(new Date('2026-10-24T22:05:00.000Z'))
    act(() => { renderer.update(flowElement({ existing: null })) })

    expect(mocks.saveArgs?.existing?.id).toBe(YESTERDAY_ENTRY.id)
    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.action.keep-draft')
  })
  it("Given the composer opened on yesterday's entry and the shell then hands it today's, should still save onto yesterday's entry", () => {
    vi.setSystemTime(new Date('2026-10-24T21:55:00.000Z'))
    const renderer = render({ existing: YESTERDAY_ENTRY })
    type(renderer, `${YESTERDAY_ENTRY.reflection}\n\nY lo que escribí después de medianoche.`)

    vi.setSystemTime(new Date('2026-10-24T22:05:00.000Z'))
    act(() => { renderer.update(flowElement({ existing: { ...YESTERDAY_ENTRY, id: 'entry-today', capturedAt: '2026-10-24T22:01:00.000Z' } })) })

    expect(mocks.saveArgs?.existing?.id).toBe(YESTERDAY_ENTRY.id)
  })
})

describe('[ComposeFlow] a save in flight when the app goes to the background', () => {
  it('Given a new page whose save is in flight, should keep it marked as being saved so it can be dropped once that day holds it', async () => {
    const renderer = render()
    toWriting(renderer)
    type(renderer, 'Lo que escribí antes de guardar.')
    mocks.isPending = true
    act(() => { renderer.update(flowElement({})) })

    goToBackground()
    await settleWrites()

    expect(readNewEntryDraft()).toMatchObject({ note: 'Lo que escribí antes de guardar.', committing: true })
  })

  it('Given a new page with no save in flight, should keep it as an ordinary draft', async () => {
    const renderer = render()
    toWriting(renderer)
    type(renderer, 'Lo dejo para luego.')

    goToBackground()
    await settleWrites()

    expect(readNewEntryDraft()?.committing).toBeUndefined()
  })
})

describe('[ComposeFlow] the page joined to today, reopened from a new hold', () => {
  it('Given a same-day join kept for later, should reopen the joined page on the next new hold, under the mood picked now with its own intensity asked first', async () => {
    const first = render({ initialMood: 3, initialStep: 1 })
    act(() => { only(first, 'IntensityFace').props.onChange(4) })
    toWriting(first)
    type(first, 'Lo que escribí en el primer intento.')
    act(() => { mocks.saveArgs?.onSameDay(TODAY_ENTRY) })
    const joinedNote = only(first, 'WritingFace').props.note as string
    expect(joinedNote).toContain('Lo que escribí en el primer intento.')
    close(first)
    await settleWrites()

    const again = render({ initialMood: 1, initialStep: 1 })
    expect(only(again, 'IntensityFace').props.value).toBe(2)
    toWriting(again)

    expect(only(again, 'WritingFace').props.note).toBe(joinedNote)
    expect(mocks.saveArgs?.existing?.id).toBe(TODAY_ENTRY.id)
    expect(only(again, 'ContextCapsule').props.moodWord).toBe('Bien')
  })

  it('Given a same-day join kept for later and the same mood held again, should reopen straight on the joined page', async () => {
    const first = render({ initialMood: 3, initialStep: 1 })
    act(() => { only(first, 'IntensityFace').props.onChange(4) })
    toWriting(first)
    type(first, 'Lo que escribí en el primer intento.')
    act(() => { mocks.saveArgs?.onSameDay(TODAY_ENTRY) })
    const joinedNote = only(first, 'WritingFace').props.note as string
    close(first)
    await settleWrites()

    const again = render({ initialMood: 3, initialStep: 1 })

    expect(again.root.findAllByType('IntensityFace' as never)).toHaveLength(0)
    expect(only(again, 'WritingFace').props.note).toBe(joinedNote)
  })

  it('Given a joined page from a day that has passed, should not reopen it as today', async () => {
    void keepEntryEditDraft(YESTERDAY_ENTRY.id, {
      mood: 1, intensity: 2, note: 'Ayer.', step: 2, entry: YESTERDAY_ENTRY,
    })
    await settleWrites()

    const fresh = render({ initialMood: 1, initialStep: 1 })
    toWriting(fresh)

    expect(only(fresh, 'WritingFace').props.note).toBe('')
    expect(mocks.saveArgs?.existing).toBeNull()
  })
})

describe('[ComposeFlow] kept words carried onto the page', () => {
  it('Given kept words carried onto the page, should let them go only once the page is saved', async () => {
    void keepEntryEditDraft(TODAY_ENTRY.id, {
      mood: 1, intensity: 2, note: `${TODAY_ENTRY.reflection}\n\nLo que quedó aparte.`, step: 2,
      entry: TODAY_ENTRY, carried: ['kept-1'],
    })
    const renderer = render({ existing: TODAY_ENTRY })

    close(renderer)
    expect(mocks.discardKeptWords).not.toHaveBeenCalled()

    const reopened = render({ existing: TODAY_ENTRY })
    act(() => { mocks.saveArgs?.onSave(TODAY_ENTRY) })

    expect(mocks.discardKeptWords).toHaveBeenCalledWith(['kept-1'])
    expect(reopened).toBeDefined()
  })

  it('Given the restored page deleted with «borrarlo», should leave the kept words where they are', () => {
    void keepEntryEditDraft(TODAY_ENTRY.id, {
      mood: 1, intensity: 2, note: `${TODAY_ENTRY.reflection}\n\nLo que quedó aparte.`, step: 2,
      entry: TODAY_ENTRY, carried: ['kept-1'],
    })
    const renderer = render({ existing: TODAY_ENTRY })

    act(() => { only(renderer, 'WritingFace').props.onDiscardDraft() })

    expect(mocks.discardKeptWords).not.toHaveBeenCalled()
  })
})

describe('[ComposeFlow] an edit the server refuses for good', () => {
  it('Given the words were set aside for that day, should drop the draft and close', async () => {
    const onClose = vi.fn()
    const renderer = render({ existing: YESTERDAY_ENTRY, onClose })
    type(renderer, `${YESTERDAY_ENTRY.reflection}\n\nMás.`)

    act(() => { mocks.saveArgs?.onSetAside?.('kept') })
    await settleWrites()

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(entryEditDraftCache.read()?.[YESTERDAY_ENTRY.id]).toBeUndefined()
    expect(mocks.hazeShow).not.toHaveBeenCalledWith(expect.objectContaining({ message: 'entry.day-closed.haze' }))
  })

  it('Given a refused edit that brought no new words, should close and say that day has ended', async () => {
    const onClose = vi.fn()
    render({ existing: YESTERDAY_ENTRY, onClose })

    act(() => { mocks.saveArgs?.onSetAside?.('nothing-new') })

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.hazeShow).toHaveBeenCalledWith(expect.objectContaining({ message: 'entry.day-closed.haze', tone: 'whisper' }))
  })
})
