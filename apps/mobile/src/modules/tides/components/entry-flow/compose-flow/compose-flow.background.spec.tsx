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
  appStateListeners: new Set<(state: string) => void>(),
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
import { entryEditDraftCache, readCommittingNewEntryDrafts } from '../../../../../core/services/cache/persisted-edit-drafts'
import { ComposeFlow } from './compose-flow'

const ENTRY: Models.MoodEntry = {
  id: 'entry-1', userId: 'u1', intensity: 3, moodSlot: 1,
  descriptor: 'Bien', reflection: 'the sea',
  capturedAt: '2026-08-14T12:00:00.000Z', createdAt: '2026-08-14T12:00:00.000Z',
  updatedAt: '2026-08-14T12:00:00.000Z', weather: null, moonPhase: null,
}

const PARAGRAPHS = 'The morning was slow.\n\nThe tram was late again.\n\nI kept thinking about her letter.'

type FlowProps = {
  existing?: Models.MoodEntry | null
  initialMood?: number | null
  initialStep?: 0 | 1 | 2
}

const render = ({ existing = null, initialMood = 0, initialStep = existing ? 2 : 0 }: FlowProps = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(ComposeFlow, { existing, initialMood, initialStep, onSaved: () => {}, onClose: () => {} }),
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

const close = (renderer: TestRenderer.ReactTestRenderer) => {
  act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
  act(() => renderer.unmount())
}

const goToBackground = () => {
  act(() => { mocks.appStateListeners.forEach((listener) => listener('background')) })
}

const settleWrites = () => new Promise<void>((resolve) => setTimeout(resolve, 0))

const dieAndRelaunch = async (renderer: TestRenderer.ReactTestRenderer) => {
  act(() => renderer.unmount())
  await settleWrites()
  await entryEditDraftCache.hydrate()
}

const reopenedPage = (existing: Models.MoodEntry | null = null) => {
  const renderer = render({ existing })
  if (!existing) toWriting(renderer)
  return only(renderer, 'WritingFace').props as { note: string; onDiscardDraft: (() => void) | null }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-10-25T12:00:00.000Z'))
  setPersistedCacheUserId('user-1')
  entryEditDraftCache.clear()
  mocks.storage.clear()
  mocks.appStateListeners.clear()
  mocks.firstSaved = true
  mocks.saveCommit.mockClear()
  mocks.isPending = false
  mocks.showError = false
  mocks.backHandler = null
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[ComposeFlow] keeping the page when Android takes the app away', () => {
  it('Given words on a new page when the app goes to the background, should keep them so the page returns after the process dies', async () => {
    const renderer = render()
    toWriting(renderer)
    type(renderer, PARAGRAPHS)

    goToBackground()
    await dieAndRelaunch(renderer)

    expect(reopenedPage()).toMatchObject({ note: PARAGRAPHS, onDiscardDraft: expect.any(Function) })
  })

  it('Given an untouched page when the app goes to the background, should write nothing', async () => {
    const renderer = render()
    toWriting(renderer)

    goToBackground()
    await dieAndRelaunch(renderer)

    expect(entryEditDraftCache.read()).toBeNull()
    expect(mocks.storage.size).toBe(0)
  })

  it('Given an edit with no change when the app goes to the background, should write nothing', async () => {
    const renderer = render({ existing: ENTRY })

    goToBackground()
    await dieAndRelaunch(renderer)

    expect(entryEditDraftCache.read()).toBeNull()
  })

  it('Given a background keep and then a save, should leave no draft behind', async () => {
    const renderer = render()
    toWriting(renderer)
    type(renderer, PARAGRAPHS)

    goToBackground()
    act(() => { mocks.saveArgs?.onSave(ENTRY) })
    await dieAndRelaunch(renderer)

    expect(reopenedPage()).toMatchObject({ note: '', onDiscardDraft: null })
  })

  it('Given an edit kept on background whose changes she then takes back before closing, should leave no stale edit draft', async () => {
    const renderer = render({ existing: ENTRY })
    type(renderer, 'the sea, and the wind')

    goToBackground()
    type(renderer, 'the sea')
    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('entry.compose.close')
    close(renderer)
    await settleWrites()
    await entryEditDraftCache.hydrate()

    expect(reopenedPage(ENTRY)).toMatchObject({ note: 'the sea', onDiscardDraft: null })
  })

  it('Given an edit draft she kept on purpose earlier, should still hold it after a background keep and a close', async () => {
    const earlier = render({ existing: ENTRY })
    type(earlier, 'the sea, and the wind')
    close(earlier)

    const reopened = render({ existing: ENTRY })
    goToBackground()
    close(reopened)
    await settleWrites()
    await entryEditDraftCache.hydrate()

    expect(reopenedPage(ENTRY)).toMatchObject({ note: 'the sea, and the wind', onDiscardDraft: expect.any(Function) })
  })

  it('Given a background-kept page reopened under another mood, should ask that mood its own intensity first and keep her words for the page', async () => {
    const renderer = render({ initialMood: 3, initialStep: 1 })
    act(() => { only(renderer, 'IntensityFace').props.onChange(4) })
    toWriting(renderer)
    type(renderer, PARAGRAPHS)

    goToBackground()
    await dieAndRelaunch(renderer)

    const resumed = render({ initialMood: 1, initialStep: 1 })
    expect(only(resumed, 'IntensityFace').props.value).toBe(2)
    expect(resumed.root.findAllByType('WritingFace' as never)).toHaveLength(0)
    toWriting(resumed)
    expect(only(resumed, 'WritingFace').props).toMatchObject({ note: PARAGRAPHS, onDiscardDraft: expect.any(Function) })
  })

  it('Given a background-kept page reopened under the same mood, should open on the page where she left it', async () => {
    const renderer = render({ initialMood: 3, initialStep: 1 })
    act(() => { only(renderer, 'IntensityFace').props.onChange(4) })
    toWriting(renderer)
    type(renderer, PARAGRAPHS)

    goToBackground()
    await dieAndRelaunch(renderer)

    const resumed = render({ initialMood: 3, initialStep: 1 })
    expect(resumed.root.findAllByType('IntensityFace' as never)).toHaveLength(0)
    expect(only(resumed, 'WritingFace').props).toMatchObject({ note: PARAGRAPHS, onDiscardDraft: expect.any(Function) })
  })
})

describe('[ComposeFlow] a save interrupted across midnight', () => {
  it('Given Save pressed before midnight and the app backgrounded after it, should keep the committing page under the day it was saved for', async () => {
    vi.setSystemTime(new Date(2026, 9, 25, 23, 59))
    const renderer = render()
    toWriting(renderer)
    type(renderer, PARAGRAPHS)
    act(() => { only(renderer, 'Button').props.onPress() })

    mocks.isPending = true
    vi.setSystemTime(new Date(2026, 9, 26, 0, 1))
    act(() => {
      renderer.update(
        createElement(ComposeFlow, { existing: null, initialMood: 0, initialStep: 0, onSaved: () => {}, onClose: () => {} }),
      )
    })
    goToBackground()
    await dieAndRelaunch(renderer)

    expect(readCommittingNewEntryDrafts().map((committing) => committing.dayKey)).toEqual(['2026-10-25'])
  })
})

describe('[ComposeFlow] a page kept with no mood', () => {
  it('Given words kept on a page with no mood and reopened with none held, should open on the page with «Guardar» live and save it as a mood-less entry', async () => {
    const first = render({ initialMood: null, initialStep: 1 })
    toWriting(first)
    type(first, PARAGRAPHS)
    close(first)
    await settleWrites()
    await entryEditDraftCache.hydrate()

    const resumed = render({ initialMood: null, initialStep: 1 })
    expect(resumed.root.findAllByType('IntensityFace' as never)).toHaveLength(0)
    expect(resumed.root.findAllByType('ContextCapsule' as never)).toHaveLength(0)
    expect(only(resumed, 'WritingFace').props.note).toBe(PARAGRAPHS)
    const save = only(resumed, 'Button')
    expect(save.props).toMatchObject({ label: 'entry.action.save', variant: 'primary', disabled: false })

    act(() => { save.props.onPress() })

    expect(mocks.saveCommit).toHaveBeenCalledTimes(1)
    expect(mocks.saveCommit).toHaveBeenCalledWith({ intensity: 2, moodWord: '', moodSlot: undefined, note: PARAGRAPHS })
  })
})
