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
    onSave: (entry: Models.MoodEntry | null) => void
    onSameDay: (entry: Models.MoodEntry) => void
  } | null,
  isPending: false,
  showError: false,
  backHandler: null as (() => boolean) | null,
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

vi.mock('../../../../../core/services/cache', async () => ({
  ...(await import('../../../../../core/services/cache/persisted-edit-drafts')),
  discardKeptWords: () => {},
}))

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
  useEntryFlowPlace: () => ({ place: mocks.place, canAsk: false, ask: () => {}, pending: false }),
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
import { carryKeptWords } from '../lib/carry-kept-words'
import { ComposeFlow } from './compose-flow'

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
}

const render = ({ existing = null, initialStep = 0, onSaved = () => {}, onClose = () => {}, withPlace }: FlowProps = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ComposeFlow, { existing, initialMood: 0, initialStep, onSaved, onClose, withPlace }),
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
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[ComposeFlow] today already written when Save lands', () => {
  const TODAYS_ENTRY: Models.MoodEntry = {
    ...ENTRY,
    id: 'entry-today',
    intensity: 5,
    moodSlot: 3,
    descriptor: 'Bajo',
    reflection: 'lo de esta mañana',
  }
  const JOINED_NOTE = 'lo de esta mañana\n\ny lo de ahora'

  const writeAndMeetToday = (note: string, today: Models.MoodEntry = TODAYS_ENTRY, onSaved = vi.fn()) => {
    const renderer = render({ onSaved })
    toWriting(renderer)
    type(renderer, note)
    act(() => { only(renderer, 'Button').props.onPress() })
    act(() => { mocks.saveArgs?.onSameDay(today) })
    return renderer
  }

  it("Given Save finds today already written, should stay on the page editing today's entry with her words after the saved ones", () => {
    const onSaved = vi.fn()
    const renderer = writeAndMeetToday('y lo de ahora', TODAYS_ENTRY, onSaved)

    expect(onSaved).not.toHaveBeenCalled()
    expect(count(renderer, 'WritingFace')).toBe(1)
    expect(only(renderer, 'WritingFace').props).toMatchObject({
      note: JOINED_NOTE,
      joined: { note: JOINED_NOTE, broughtFrom: 'lo de esta mañana'.length + 2 },
    })
    expect(mocks.saveArgs?.existing).toBe(TODAYS_ENTRY)
  })

  it('Given the joined page, should keep the mood and intensity she just chose so the next Save is a plain update', () => {
    const renderer = writeAndMeetToday('y lo de ahora')

    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ moodWord: 'A gusto', intensityWord: 'i2' })
    act(() => { only(renderer, 'Button').props.onPress() })

    expect(mocks.saveCommit).toHaveBeenLastCalledWith({ intensity: 2, moodWord: 'A gusto', moodSlot: 0, note: JOINED_NOTE })
  })

  it("Given the joined page left for later, should keep it as today's entry's draft and let the new-entry draft go", () => {
    leaveWordsForLater('y lo de ahora')
    const renderer = render()
    toWriting(renderer)
    act(() => { only(renderer, 'Button').props.onPress() })
    act(() => { mocks.saveArgs?.onSameDay(TODAYS_ENTRY) })

    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.action.keep-draft')
    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => renderer.unmount())

    expect(reopenedPage(TODAYS_ENTRY).note).toBe(JOINED_NOTE)
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given the joined page saved, should let every draft of it go', () => {
    leaveWordsForLater('y lo de ahora')
    const renderer = render()
    toWriting(renderer)
    act(() => { mocks.saveArgs?.onSameDay(TODAYS_ENTRY) })
    act(() => { mocks.saveArgs?.onSave({ ...TODAYS_ENTRY, reflection: JOINED_NOTE }) })
    act(() => renderer.unmount())

    expect(reopenedPage(TODAYS_ENTRY).note).toBe('lo de esta mañana')
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given a joined page longer than one page, should cut nothing, say it does not fit and hold Save until it does', () => {
    const saved = 's'.repeat(REFLECTION_MAX_LENGTH - 10)
    const renderer = writeAndMeetToday('n'.repeat(100), { ...TODAYS_ENTRY, reflection: saved })

    expect(only(renderer, 'WritingFace').props.note).toHaveLength(REFLECTION_MAX_LENGTH + 92)
    expect(only(renderer, 'WritingFace').props.room).toBe('over')
    expect(only(renderer, 'Button').props.disabled).toBe(true)

    type(renderer, `${saved}\n\nn`)
    expect(only(renderer, 'Button').props.disabled).toBe(false)
  })

  it('Given a joined page longer than one page left for later, should keep every word of it', () => {
    const saved = 's'.repeat(REFLECTION_MAX_LENGTH - 10)
    const today = { ...TODAYS_ENTRY, reflection: saved }
    const renderer = writeAndMeetToday('n'.repeat(100), today)

    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => renderer.unmount())

    expect(reopenedPage(today).note).toHaveLength(REFLECTION_MAX_LENGTH + 92)
  })
})

describe('[ComposeFlow] words kept offline, carried on with «seguir escribiendo»', () => {
  const MOOD_WORDS = ['A gusto', 'Bien', 'Neutro', 'Bajo', 'Mal']
  const TODAYS_ENTRY: Models.MoodEntry = {
    ...ENTRY,
    id: 'entry-today',
    intensity: 5,
    moodSlot: 3,
    descriptor: 'Bajo',
    reflection: 'lo de esta mañana',
  }
  const CARRIED_NOTE = 'lo de esta mañana\n\nlo que escribí sin red'

  const openCarried = (kept: Parameters<typeof carryKeptWords>[1]) => {
    const joined = carryKeptWords(TODAYS_ENTRY, kept, MOOD_WORDS)
    let renderer!: TestRenderer.ReactTestRenderer
    act(() => {
      renderer = TestRenderer.create(
        createElement(ComposeFlow, {
          existing: TODAYS_ENTRY,
          initialMood: 3,
          initialStep: 2,
          onSaved: () => {},
          onClose: () => {},
          joined,
        }),
      )
    })
    return { renderer, joined }
  }

  it("Given words kept with the mood she chose offline, should open today's entry with the joined page and that mood and intensity in the capsule", () => {
    const { renderer, joined } = openCarried({
      note: 'lo que escribí sin red',
      ids: ['outbox-1'],
      moment: { intensity: 2, descriptor: 'A gusto', moodSlot: 0 },
    })

    expect(only(renderer, 'WritingFace').props).toMatchObject({ note: CARRIED_NOTE, joined })
    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ moodWord: 'A gusto', intensityWord: 'i1' })
    expect(mocks.saveArgs?.existing).toBe(TODAYS_ENTRY)
  })

  it('Given the carried page saved, should send her kept mood, intensity and the joined words as a plain update of today', () => {
    const { renderer } = openCarried({
      note: 'lo que escribí sin red',
      ids: ['outbox-1'],
      moment: { intensity: 2, descriptor: 'A gusto', moodSlot: 0 },
    })

    act(() => { only(renderer, 'Button').props.onPress() })

    expect(mocks.saveCommit).toHaveBeenLastCalledWith({ intensity: 1, moodWord: 'A gusto', moodSlot: 0, note: CARRIED_NOTE })
  })

  it("Given words kept by an earlier build with no mood, should open on today's own mood and intensity", () => {
    const { renderer } = openCarried({ note: 'lo que escribí sin red', ids: ['outbox-1'] })

    expect(only(renderer, 'WritingFace').props.note).toBe(CARRIED_NOTE)
    expect(only(renderer, 'ContextCapsule').props).toMatchObject({ moodWord: 'Bajo', intensityWord: 'i4' })
  })
})
