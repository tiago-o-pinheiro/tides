import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'
import { stylesFor } from './styles'

const mocks = vi.hoisted(() => ({
  backHandler: null as (() => boolean) | null,
  dayEntryArgs: [] as { entryId: string | null; known: unknown }[],
  fetched: null as unknown,
  hazeShow: vi.fn(),
  carryKeptWords: vi.fn(),
  keptWordsHaze: vi.fn(),
}))

vi.mock('react-native', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    View: mockPrimitive('View'),
    Text: mockPrimitive('Text'),
    Pressable: mockPrimitive('Pressable'),
    StyleSheet: {
      create: (styles: unknown) => styles,
      absoluteFill: {},
      absoluteFillObject: {},
    },
    Keyboard: {
      addListener: () => ({ remove: () => {} }),
      dismiss: () => {},
    },
    BackHandler: {
      addEventListener: (_event: string, handler: () => boolean) => {
        mocks.backHandler = handler
        return { remove: () => { mocks.backHandler = null } }
      },
    },
    Platform: { OS: 'ios', Version: 17 },
    useWindowDimensions: () => ({ width: 390, height: 844, fontScale: 1 }),
  }
})

vi.mock('expo-blur', () => ({
  BlurView: (props: Record<string, unknown>) => createElement('BlurView', props),
}))

vi.mock('react-native-reanimated', () => {
  const mockPrimitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    default: { View: mockPrimitive('AnimatedView') },
    Easing: { bezier: () => (t: number) => t },
  }
})

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))

vi.mock('../../../../common/components', () => ({
  useHaze: () => ({ show: mocks.hazeShow, dedupeReset: () => {} }),
  GLOW_SIZE_MUL: 2,
}))

vi.mock('@tides/ui', () => ({
  SheetGrabber: () => createElement('SheetGrabber'),
  QuietAction: (props: Record<string, unknown>) => createElement('QuietAction', props),
}))

vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: { id: 'user-1' } }),
}))

vi.mock('../../../notifications/components/notify-invite', () => ({
  NotifyInvite: (props: Record<string, unknown>) => createElement('NotifyInvite', props),
}))

vi.mock('../../../language', () => ({
  useTranslate: () => (id: string) => id,
}))

vi.mock('../../tides.layout', () => ({
  MOOD_WORD_COLOR_IDX: [0, 1, 2, 3, 4],
  MOOD_WORD_KEYS: ['A gusto', 'Bien', 'Neutro', 'Bajo', 'Mal'],
  moodWordIndexFromDescriptor: () => null,
}))

vi.mock('../day-page', () => ({
  DayPage: (props: Record<string, unknown>) => createElement('DayPage', props),
  useDayEntry: (args: { entryId: string | null; known: unknown }) => {
    mocks.dayEntryArgs.push(args)
    return args.known ?? (args.entryId ? mocks.fetched : null)
  },
}))

vi.mock('../surface-top-bar', () => ({
  SurfaceTopBar: (props: Record<string, unknown>) => createElement('SurfaceTopBar', props),
}))

vi.mock('./day-surface/day-surface', async () => {
  const { useHardwareBack } = await import('./hooks/use-hardware-back')
  return {
    DaySurface: (props: Record<string, unknown>) => {
      useHardwareBack(props.open as boolean, props.onClose as () => void)
      return createElement('DayPage', props)
    },
  }
})

vi.mock('./compose-flow', () => ({
  ComposeFlow: (props: Record<string, unknown>) => createElement('ComposeFlow', props),
}))

vi.mock('./composer-surface', () => ({
  ComposerSurface: (props: Record<string, unknown>) =>
    createElement('ComposerSurface', props, (props as { children?: unknown }).children as never),
}))

vi.mock('./hooks/use-anchor-prewarm', () => ({
  useAnchorPrewarm: () => {},
}))

vi.mock('./hooks/use-kept-words-haze', () => ({
  useKeptWordsHaze: () => mocks.keptWordsHaze(),
}))

vi.mock('./lib/carry-kept-words', () => ({
  carryKeptWords: (...args: unknown[]) => mocks.carryKeptWords(...args),
}))

vi.mock('./hooks/use-entry-flow-motion', () => ({
  useEntryFlowMotion: () => ({ mounted: true, scrimStyle: {}, openProgress: { value: 1 } }),
}))

import { EntryFlow } from './entry-flow'

const entryOf = (overrides: Partial<Models.MoodEntry> = {}): Models.MoodEntry => ({
  id: 'entry-1',
  userId: 'u1',
  intensity: 3,
  moodSlot: 0,
  descriptor: 'A gusto',
  reflection: 'before',
  capturedAt: '2026-08-14T12:00:00.000Z',
  createdAt: '2026-08-14T12:00:00.000Z',
  updatedAt: '2026-08-14T12:00:00.000Z',
  weather: null,
  moonPhase: null,
  ...overrides,
})

type FlowProps = {
  existing?: Models.MoodEntry | null
  dayEntryId?: string | null
  readOnly?: boolean
  onClose?: () => void
  onSave?: (entry: Models.MoodEntry | null) => void
  resuming?: { threadId: string; label: string }
}

const render = ({
  existing = null,
  dayEntryId = null,
  readOnly = false,
  onClose = () => {},
  onSave = () => {},
  resuming,
}: FlowProps = {}) => {
  let renderer!: TestRenderer.ReactTestRenderer
  act(() => {
    renderer = TestRenderer.create(
      createElement(EntryFlow, {
        open: true,
        initialMood: 0,
        onClose,
        onSave,
        existing,
        dayEntryId,
        readOnly,
        ...(resuming ? { resuming } : {}),
      }),
    )
  })
  return renderer
}

const only = (renderer: TestRenderer.ReactTestRenderer, type: string) =>
  renderer.root.findByType(type as never)

const count = (renderer: TestRenderer.ReactTestRenderer, type: string) =>
  renderer.root.findAllByType(type as never).length

beforeEach(() => {
  mocks.backHandler = null
  mocks.dayEntryArgs = []
  mocks.fetched = null
  mocks.hazeShow.mockClear()
})

describe('[EntryFlow] the composer surface', () => {
  it('passes a held thread to a new composition and suppresses it for existing entries', () => {
    const resuming = { threadId: 't1', label: 'las actas' }
    const fresh = render({ resuming })
    expect(only(fresh, 'ComposeFlow').props.resuming).toEqual(resuming)
    const edit = render({ resuming, existing: entryOf() })
    expect(only(edit, 'ComposeFlow').props.resuming).toBeNull()
  })
  it('Given Today opening, should open straight on the full-screen composer with no choice and no orb', () => {
    const renderer = render()

    expect(only(renderer, 'ComposeFlow').props).toMatchObject({ existing: null, initialMood: 0, initialStep: 0 })
    expect(count(renderer, 'ChoiceFace')).toBe(0)
    expect(count(renderer, 'IdentityBlock')).toBe(0)
    expect(count(renderer, 'SheetGrabber')).toBe(0)
  })

  it('Given the composer is showing, should leave hardware back to the composer itself', () => {
    render()

    expect(mocks.backHandler).toBeNull()
  })

  it('Given the composer saves an entry, should hand it to Today and turn into its day page', () => {
    const onSave = vi.fn()
    const saved = entryOf({ id: 'entry-9', reflection: 'the sea at noon' })
    const renderer = render({ onSave })

    act(() => { only(renderer, 'ComposeFlow').props.onSaved(saved) })

    expect(onSave).toHaveBeenCalledWith(saved)
    expect(count(renderer, 'ComposeFlow')).toBe(0)
    expect(only(renderer, 'DayPage').props).toMatchObject({ entry: saved, origin: 'composer' })
    expect(only(renderer, 'DayPage').props.afterThread).toMatchObject({ props: { userId: 'user-1' } })
  })

  it('Given the composer hands back no entry, should hand null to Today and not invent a day page', () => {
    const onSave = vi.fn()
    const renderer = render({ onSave })

    act(() => { only(renderer, 'ComposeFlow').props.onSaved(null) })

    expect(onSave).toHaveBeenCalledWith(null)
    expect(count(renderer, 'DayPage')).toBe(0)
  })
})

describe('[EntryFlow] the day page route', () => {
  it('Given an entry id, should open straight on that entry as a reopened day page', () => {
    mocks.fetched = entryOf({ id: 'entry-7' })
    const renderer = render({ dayEntryId: 'entry-7' })

    expect(mocks.dayEntryArgs.at(-1)).toEqual({ entryId: 'entry-7', known: null })
    expect(only(renderer, 'DayPage').props).toMatchObject({ origin: 'reopened' })
    expect(only(renderer, 'DayPage').props.afterThread).toBeUndefined()
    expect(count(renderer, 'ComposeFlow')).toBe(0)
  })

  it("Given the route names today's held entry, should reuse it rather than fetch", () => {
    const today = entryOf({ id: 'entry-7' })
    render({ dayEntryId: 'entry-7', existing: today })

    expect(mocks.dayEntryArgs.at(-1)).toEqual({ entryId: 'entry-7', known: today })
  })

  it('Given the routed day page closes, should keep the page in view while the surface fades', () => {
    mocks.fetched = entryOf({ id: 'entry-7' })
    const renderer = render({ dayEntryId: 'entry-7' })

    act(() => {
      renderer.update(
        createElement(EntryFlow, {
          open: false,
          initialMood: 0,
          onClose: () => {},
          onSave: () => {},
          dayEntryId: null,
        }),
      )
    })

    expect(mocks.dayEntryArgs.at(-1)).toEqual({ entryId: 'entry-7', known: null })
    expect(count(renderer, 'DayPage')).toBe(1)
  })

  it('Given the entry is still on its way, should hold only the close bar', () => {
    const onClose = vi.fn()
    const renderer = render({ dayEntryId: 'entry-7', onClose })

    expect(count(renderer, 'DayPage')).toBe(0)
    expect(only(renderer, 'SurfaceTopBar').props.label).toBe('day.close')
    act(() => { only(renderer, 'SurfaceTopBar').props.onPress() })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('Given the day page, should close on hardware back', () => {
    const onClose = vi.fn()
    mocks.fetched = entryOf({ id: 'entry-7' })
    render({ dayEntryId: 'entry-7', onClose })

    act(() => { mocks.backHandler?.() })

    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it("Given today's entry kept without words, should offer to add them on the writing page of that entry", () => {
    const wordless = entryOf({ id: 'entry-7', reflection: '  ', capturedAt: new Date().toISOString() })
    mocks.fetched = wordless
    const renderer = render({ dayEntryId: 'entry-7', resuming: { threadId: 't1', label: 'las actas' } })

    act(() => { only(renderer, 'DayPage').props.onAddWords() })

    expect(only(renderer, 'ComposeFlow').props).toMatchObject({ existing: wordless, initialStep: 2, resuming: null })
  })

  it('Given an entry that already has words, should not offer to add them', () => {
    mocks.fetched = entryOf({ id: 'entry-7', capturedAt: new Date().toISOString() })
    const renderer = render({ dayEntryId: 'entry-7' })

    expect(only(renderer, 'DayPage').props.onAddWords).toBeUndefined()
  })

  it('Given a wordless entry from another day, should not offer to add them', () => {
    mocks.fetched = entryOf({ id: 'entry-7', reflection: '', capturedAt: '2020-01-01T12:00:00.000Z' })
    const renderer = render({ dayEntryId: 'entry-7' })

    expect(only(renderer, 'DayPage').props.onAddWords).toBeUndefined()
  })

  it('Given the read-only state while the Terms wait, should not offer to add words', () => {
    mocks.fetched = entryOf({ id: 'entry-7', reflection: '', capturedAt: new Date().toISOString() })
    const renderer = render({ dayEntryId: 'entry-7', readOnly: true })

    expect(only(renderer, 'DayPage').props.onAddWords).toBeUndefined()
  })
})

describe('[EntryFlow] words that waited on the day page', () => {
  const KEPT = { note: 'lo que no llegó', ids: ['outbox:1'] }
  const JOINED = { note: 'before\n\nlo que no llegó', broughtFrom: 8 }

  it("Given today's page holds words that did not get saved, should open the composer on today's entry with them joined", () => {
    const today = entryOf({ id: 'entry-7', capturedAt: new Date().toISOString() })
    mocks.fetched = today
    mocks.carryKeptWords.mockReturnValue(JOINED)
    const renderer = render({ dayEntryId: 'entry-7' })

    act(() => { only(renderer, 'DayPage').props.onContinueWords(KEPT) })

    expect(mocks.carryKeptWords).toHaveBeenCalledWith(today, KEPT, ['A gusto', 'Bien', 'Neutro', 'Bajo', 'Mal'])
    expect(only(renderer, 'ComposeFlow').props).toMatchObject({ existing: today, initialStep: 2, joined: JOINED })
  })

  it('Given a past day, should leave the words to be copied rather than continued', () => {
    mocks.fetched = entryOf({ id: 'entry-7', capturedAt: '2020-01-01T12:00:00.000Z' })
    const renderer = render({ dayEntryId: 'entry-7' })

    expect(only(renderer, 'DayPage').props.onContinueWords).toBeUndefined()
  })

  it('Given the read-only state while the Terms wait, should not open the composer for them', () => {
    mocks.fetched = entryOf({ id: 'entry-7', capturedAt: new Date().toISOString() })
    const renderer = render({ dayEntryId: 'entry-7', readOnly: true })

    expect(only(renderer, 'DayPage').props.onContinueWords).toBeUndefined()
  })

  it('Given the app open on any face, should listen for words a drain set aside', () => {
    mocks.keptWordsHaze.mockClear()
    render()

    expect(mocks.keptWordsHaze).toHaveBeenCalled()
  })
})

describe('[EntryFlow] Today\'s offer', () => {
  it('Given Today opening the flow, should offer only the day composer and never a dream choice', () => {
    const renderer = render()

    expect(count(renderer, 'ComposeFlow')).toBe(1)
    expect(count(renderer, 'ChoiceFace')).toBe(0)
    expect(count(renderer, 'DreamFace')).toBe(0)
  })

  describe('[edit today]', () => {
    it("Given today's entry with words, should offer Edit and open the composer exactly as the hold on the saved orb does", () => {
      const written = entryOf({ id: 'entry-7', capturedAt: new Date().toISOString() })
      mocks.fetched = written
      const held = render({ existing: written })
      const heldProps = only(held, 'ComposeFlow').props
      act(() => held.unmount())

      const renderer = render({ dayEntryId: 'entry-7' })
      act(() => { only(renderer, 'DayPage').props.onEditToday() })

      expect(only(renderer, 'ComposeFlow').props).toMatchObject({
        existing: written,
        initialStep: heldProps.initialStep,
        resuming: heldProps.resuming,
        joined: heldProps.joined,
      })
    })

    it('Given an entry with no words, should offer add words and not Edit', () => {
      mocks.fetched = entryOf({ id: 'entry-7', reflection: ' ', capturedAt: new Date().toISOString() })

      expect(only(render({ dayEntryId: 'entry-7' }), 'DayPage').props.onEditToday).toBeUndefined()
    })

    it('Given another day, should not offer Edit', () => {
      mocks.fetched = entryOf({ id: 'entry-7', capturedAt: '2020-01-01T12:00:00.000Z' })

      expect(only(render({ dayEntryId: 'entry-7' }), 'DayPage').props.onEditToday).toBeUndefined()
    })

    it('Given the read-only state, should not offer Edit', () => {
      mocks.fetched = entryOf({ id: 'entry-7', capturedAt: new Date().toISOString() })

      expect(only(render({ dayEntryId: 'entry-7', readOnly: true }), 'DayPage').props.onEditToday).toBeUndefined()
    })
  })
})
