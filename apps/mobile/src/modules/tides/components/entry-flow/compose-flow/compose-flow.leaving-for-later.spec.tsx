import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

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
import { entryEditDraftCache, keepEntryEditDraft } from '../../../../../core/services/cache/persisted-edit-drafts'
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
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[ComposeFlow] leaving for later', () => {
  it('Given nothing written, should offer close and leave no draft behind', () => {
    const onClose = vi.fn()
    const renderer = render({ onClose })

    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.compose.close')
    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => renderer.unmount())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given words on the page, should offer Leave for later and keep them on close or hardware back', () => {
    const onClose = vi.fn()
    const renderer = render({ onClose })
    toWriting(renderer)
    type(renderer, 'half a thought')

    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.action.keep-draft')
    act(() => { mocks.backHandler?.() })
    act(() => renderer.unmount())

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(reopenedPage().note).toBe('half a thought')
  })

  it('Given a draft left for later, should restore its words and offer to delete them', () => {
    leaveWordsForLater('half a thought')
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'WritingFace').props.note).toBe('half a thought')
    act(() => { only(renderer, 'WritingFace').props.onDiscardDraft() })
    act(() => renderer.unmount())

    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it("Given words left for later on a new entry yesterday, should offer them to today's new entry with the line and «borrarlo»", () => {
    onDay(TODAY)
    leaveWordsForLater('what yesterday carried')

    onDay(TOMORROW)
    const page = reopenedPage()

    expect(page.note).toBe('what yesterday carried')
    expect(page.onDiscardDraft).toEqual(expect.any(Function))
  })

  it("Given yesterday's words offered today, should keep them through every close until she saves", () => {
    onDay(TODAY)
    leaveWordsForLater('what yesterday carried')
    onDay(TOMORROW)

    const glanced = render()
    toWriting(glanced)
    act(() => { only(glanced, 'SurfaceTopBar').props.onPress() })
    act(() => glanced.unmount())
    expect(reopenedPage().note).toBe('what yesterday carried')

    const saving = render()
    toWriting(saving)
    act(() => { mocks.saveArgs?.onSave(ENTRY) })
    act(() => saving.unmount())
    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it("Given yesterday's words emptied from the page and the page closed, should let them go", () => {
    onDay(TODAY)
    leaveWordsForLater('what yesterday carried')
    onDay(TOMORROW)

    const renderer = render()
    toWriting(renderer)
    type(renderer, '')
    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.compose.close')
    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    act(() => renderer.unmount())

    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it("Given yesterday's words carried on and left again today, should bring back the page as she left it today", () => {
    onDay(TODAY)
    leaveWordsForLater('what yesterday carried')
    onDay(TOMORROW)
    leaveWordsForLater('what yesterday carried, and what today carries')

    expect(reopenedPage().note).toBe('what yesterday carried, and what today carries')
  })

  it('Given words an earlier build left under the one shared key, should restore them on any later day too', () => {
    void keepEntryEditDraft('new', { mood: 3, intensity: 4, note: 'kept by the earlier build', step: 2 })

    const restored = render()
    toWriting(restored)
    expect(only(restored, 'WritingFace').props.note).toBe('kept by the earlier build')
    act(() => { only(restored, 'SurfaceTopBar').props.onPress() })
    act(() => restored.unmount())

    expect(reopenedPage().note).toBe('kept by the earlier build')
    onDay(TOMORROW)
    expect(reopenedPage().note).toBe('kept by the earlier build')
  })

  it("Given a new entry's words left for later, should keep them away from an edit of an existing entry", () => {
    leaveWordsForLater('half a thought')

    expect(reopenedPage(ENTRY)).toMatchObject({ note: 'the sea', onDiscardDraft: null })
  })

  it('Given no draft, should offer nothing to delete', () => {
    const renderer = render()
    toWriting(renderer)

    expect(only(renderer, 'WritingFace').props.onDiscardDraft).toBeNull()
  })
})
