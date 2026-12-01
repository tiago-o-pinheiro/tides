import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  todayEntry: null as { id?: string; capturedAt?: string; safetyFlag?: boolean } | null,
  pollerAskedFor: [] as Array<string | null>,
  heldEntryId: undefined as string | undefined,
  heldEntryCapturedAt: undefined as string | undefined,
  heldOpenDay: undefined as (() => void) | undefined,
  aiEnabled: true,
  heldReflectionsEnabled: undefined as boolean | undefined,
  termsReadOnly: false,
  firstCheckinSaved: true,
  phoneHasSaved: true,
  reopen: vi.fn(),
  dialProps: null as Record<string, unknown> | null,
  dayLineArgs: null as Record<string, unknown> | null,
  dayLineProps: null as Record<string, unknown> | null,
  heldRendered: false,
  heldRestingOrbLabel: undefined as string | undefined,
  keptThread: null as Models.KeptThread | null,
  dropThread: vi.fn(async () => true),
  dayLineKey: 'day-line:yesterday:e1',
  dayLineAction: undefined as { label: string; accessibilityLabel: string; onPress: () => void } | undefined,
  openEntry: vi.fn(),
}))

vi.mock('react-native', () => {
  const primitive = (name: string) => (props: Record<string, unknown>) =>
    createElement(name, props, (props as { children?: unknown }).children as never)
  return {
    Text: primitive('Text'),
    View: primitive('View'),
    ScrollView: primitive('ScrollView'),
    FlatList: primitive('FlatList'),
    SectionList: primitive('SectionList'),
  }
})
vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}))
vi.mock('@tides/styleguide', () => ({
  spacing: [0, 1, 2, 3],
  todayBottomReserve: () => 0,
  typography: { display: { lineHeight: 44 } },
}))
vi.mock('@tides/ui/theme', () => ({ useTheme: () => ({ scheme: 'dark' }) }))
vi.mock('@tides/ui/hooks/use-platform-feature', () => ({
  usePlatformFeature: () => false,
}))
vi.mock('../../../common/components', () => ({
  MoonDial: (props: Record<string, unknown>) => {
    mocks.dialProps = props
    return createElement('MoonDial')
  },
}))
vi.mock('../../../common/hooks/use-capped-line-height', () => ({
  useCappedLineHeight: (lineHeight: number, ceiling: number) => `${lineHeight}@${ceiling}`,
}))
vi.mock('../../../core/services/legal-notice', () => ({
  useTermsReadOnly: () => mocks.termsReadOnly,
  requestLegalNoticeReopen: mocks.reopen,
}))
vi.mock('../../../core/services/auth', () => ({
  useAuth: () => ({
    user: {
      astrologyEnabled: true,
      aiReflectionsEnabled: mocks.aiEnabled,
      birthDate: '1989-07-03',
      birthTime: '04:15',
      birthPlace: 'Braga, Portugal',
      birthPlaceLat: 41.55,
      birthPlaceLng: -8.42,
    },
  }),
}))
vi.mock('../../../core/services/prefs', () => ({
  hasFirstCheckinSaved: () => mocks.phoneHasSaved,
}))
vi.mock('../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../hooks/use-day-line', () => ({
  useDayLine: (args: Record<string, unknown>) => {
    mocks.dayLineArgs = args
    return {
      text: 'today.line.yesterday',
      eventKey: mocks.dayLineKey,
      firstCheckinSaved: mocks.firstCheckinSaved,
      action: mocks.dayLineAction,
    }
  },
}))
vi.mock('../hooks/use-kept-thread', () => ({
  useKeptThread: () => ({ thread: mocks.keptThread, drop: mocks.dropThread }),
}))
vi.mock('../hooks/use-insight-poller', () => ({
  useInsightPoller: (id: string | null) => {
    mocks.pollerAskedFor.push(id)
    return { insight: null }
  },
}))
vi.mock('../hooks/use-today-entry', () => ({ useTodayEntry: () => ({ data: mocks.todayEntry }) }))
vi.mock('../hooks/use-today-dev-regenerate', () => ({ useTodayDevRegenerate: () => null }))
vi.mock('../hooks/use-today-mood-color', () => ({
  useTodayMoodColor: () => ({ moodWords: [], moodWord: 'calm', moodColorIdx: 0 }),
}))
vi.mock('../components/avatar-button', () => ({ AvatarButton: () => null }))
vi.mock('../components/day-line', () => ({
  DayLine: (props: Record<string, unknown>) => {
    mocks.dayLineProps = props
    return createElement('DayLine')
  },
}))
vi.mock('../components/today-held-view', () => ({
  TodayHeldView: (props: { onOpenDay?: () => void; reflectionsEnabled: boolean; restingOrbLabel: string; entryId?: string; entryCapturedAt?: string }) => {
    mocks.heldEntryId = props.entryId
    mocks.heldEntryCapturedAt = props.entryCapturedAt
    mocks.heldOpenDay = props.onOpenDay
    mocks.heldRestingOrbLabel = props.restingOrbLabel
    mocks.heldReflectionsEnabled = props.reflectionsEnabled
    mocks.heldRendered = true
    return createElement('TodayHeldView')
  },
}))
vi.mock('./Today.view.styles', () => ({
  GREETING_FONT_SCALE_CEILING: 1.3,
  stylesFor: () => new Proxy({}, { get: () => ({}) }),
}))

import { TodayView } from './Today.view'

const SCROLL_CONTAINERS = ['ScrollView', 'FlatList', 'SectionList']

type RenderArgs = {
  held?: boolean
  mood?: number | null
  safetyConcern?: boolean
  onOpenDay?: () => void
  promptTimeOfDay?: 'morning' | 'noon' | 'evening' | 'night'
  todayEntryId?: string
}

const render = ({ held = true, mood = null, safetyConcern = false, onOpenDay, promptTimeOfDay, todayEntryId }: RenderArgs = {}) => {
  let tree!: TestRenderer.ReactTestRenderer
  act(() => {
    tree = TestRenderer.create(
      createElement(TodayView, {
        greeting: 'hi',
        mood,
        setMood: () => {},
        held,
        onOpenEntry: mocks.openEntry,
        onOpenDay,
        safetyConcern,
        todayEntryId,
        ...(promptTimeOfDay !== undefined ? { promptTimeOfDay } : {}),
      }),
    )
  })
  return tree
}

const typesIn = (tree: TestRenderer.ReactTestRenderer): string[] =>
  tree.root.findAll(() => true).map((node) => String(node.type))

beforeEach(() => {
  mocks.todayEntry = null
  mocks.pollerAskedFor.length = 0
  mocks.heldEntryId = undefined
  mocks.heldEntryCapturedAt = undefined
  mocks.heldOpenDay = undefined
  mocks.aiEnabled = true
  mocks.heldReflectionsEnabled = undefined
  mocks.termsReadOnly = false
  mocks.firstCheckinSaved = true
  mocks.phoneHasSaved = true
  mocks.dialProps = null
  mocks.dayLineArgs = null
  mocks.dayLineProps = null
  mocks.heldRendered = false
  mocks.heldRestingOrbLabel = undefined
  mocks.reopen.mockClear()
  mocks.openEntry.mockClear()
  mocks.keptThread = null
  mocks.dayLineKey = 'day-line:yesterday:e1'
  mocks.dayLineAction = undefined
})

describe('[TodayView] the held view', () => {
  it("Given the reading is opened, should hand the held view the way to today's day page", () => {
    const onOpenDay = vi.fn()

    render({ onOpenDay })

    expect(mocks.heldOpenDay).toBe(onOpenDay)
  })

  it('Given AI reflections are off, should tell the held view not to expect one', () => {
    mocks.aiEnabled = false

    render()

    expect(mocks.heldReflectionsEnabled).toBe(false)
  })

  it('Given the hour, should hand the held view the label the orb has on a day with no check-in', () => {
    render({ held: false, promptTimeOfDay: 'night' })
    const dialLabel = mocks.dialProps?.promptText

    render({ held: true, promptTimeOfDay: 'night' })

    expect(mocks.heldRestingOrbLabel).toBe(dialLabel)
    expect(mocks.heldRestingOrbLabel).toBe('today.dial.prompt.night')
  })
})

describe('[TodayView] one moon in view', () => {
  it('Given any state, should put the person\'s day line under the greeting and no moon or sky line in the header', () => {
    for (const held of [true, false]) {
      const tree = render({ held })
      const texts = tree.root.findAll((node) => String(node.type) === 'Text')

      expect(texts.map((node) => node.props.children)).toEqual(['hi'])
      expect(typesIn(tree)).toContain('DayLine')
      expect(typesIn(tree)).not.toContain('MoonPhase')
      act(() => tree.unmount())
    }
  })

  it('Given the day line, should hand it the resolved text and key unchanged', () => {
    render({ held: false })

    expect(mocks.dayLineProps).toEqual({
      text: 'today.line.yesterday',
      eventKey: 'day-line:yesterday:e1',
      action: undefined,
    })
  })

  it('Given today weighs, should tell the day line so it stays empty', () => {
    render({ held: true, safetyConcern: true })

    expect(mocks.dayLineArgs).toMatchObject({ held: true, wordChosen: false, safetyConcern: true, termsReadOnly: false })
  })

  it('Given a word chosen on the dial, should tell the day line so it can move from the word to the hold', () => {
    render({ held: false, mood: 3 })

    expect(mocks.dayLineArgs).toMatchObject({ wordChosen: true })
  })

  it('Given a large font scale, should cap the greeting\'s glyphs and its line box at the same ceiling', () => {
    const tree = render()
    const greeting = tree.root.find(
      (node) => String(node.type) === 'Text' && node.props.children === 'hi',
    )

    expect(greeting.props.maxFontSizeMultiplier).toBe(1.3)
    expect(greeting.props.numberOfLines).toBe(2)
    expect(greeting.props.style[1]).toEqual({ lineHeight: '44@1.3' })
  })
})

describe('[TodayView] the first time', () => {
  it('Given no check-in saved yet, should invite the hold with the orb\'s own first-time rings', () => {
    mocks.firstCheckinSaved = false
    mocks.phoneHasSaved = false

    render({ held: false, mood: 3 })

    expect(mocks.dialProps!.inviteHold).toBe(true)
    expect(mocks.dialProps!.hintIdleText).toBe('today.dial.hint-idle-first')
  })

  it('Given a check-in was saved before, should leave the orb as it always is', () => {
    render({ held: false })

    expect(mocks.dialProps!.inviteHold).toBe(false)
    expect(mocks.dialProps!.hintIdleText).toBe('today.dial.hint-idle')
  })

  it('Given the Terms are read-only, should never invite a hold that cannot save', () => {
    mocks.firstCheckinSaved = false
    mocks.phoneHasSaved = false
    mocks.termsReadOnly = true

    render({ held: false })

    expect(mocks.dialProps!.inviteHold).toBe(false)
  })

  it('Given a returning account on a phone that has never saved, should leave the orb as it always is', () => {
    mocks.phoneHasSaved = false

    render({ held: false })

    expect(mocks.dialProps!.inviteHold).toBe(false)
    expect(mocks.dialProps!.hintIdleText).toBe('today.dial.hint-idle')
  })
})

describe('[TodayView] never scrolls', () => {
  it('Given every state Today can be in, should render no scroll container', () => {
    const states: RenderArgs[] = [
      { held: false },
      { held: false, mood: 3 },
      { held: true },
      { held: true, safetyConcern: true },
    ]
    for (const readOnly of [false, true]) {
      mocks.termsReadOnly = readOnly
      for (const state of states) {
        const tree = render(state)

        expect(typesIn(tree).filter((type) => SCROLL_CONTAINERS.includes(type))).toEqual([])
        act(() => tree.unmount())
      }
    }
  })
})

describe('[TodayView] read-only after Not now', () => {
  beforeEach(() => {
    mocks.termsReadOnly = true
  })

  it('Given a read-only account on a day with no entry, should settle the dial on the read-only line and open the Terms from a touch on the orb', () => {
    render({ held: false })

    expect(mocks.dialProps!.settledLine).toBe('legal.notice.readonly.today')
    expect(mocks.dialProps!.restingPressHint).toBe('legal.notice.readonly.dial.a11y')
    expect(mocks.dialProps!.onRestingPress).toBe(mocks.reopen)
  })

  it('Given a read-only account that already checked in today, should still show the settled dial and never the reflection body', () => {
    render({ held: true })

    expect(mocks.dialProps!.settledLine).toBe('legal.notice.readonly.today')
    expect(mocks.heldRendered).toBe(false)
  })

  it('Given a read-only account with a mood chosen in this session, should hand the dial no value so the orb stays unlit', () => {
    render({ held: false, mood: 3 })

    expect(mocks.dialProps!.value).toBeNull()
  })

  it('Given the account accepted, should return the live dial with no settled line and no resting press', () => {
    mocks.termsReadOnly = false

    render({ held: false, mood: 3 })

    expect(mocks.dialProps!.settledLine).toBeUndefined()
    expect(mocks.dialProps!.onRestingPress).toBeUndefined()
    expect(mocks.dialProps!.value).toBe(3)
  })

  it('Given an account that is not read-only and has checked in, should show the held view', () => {
    mocks.termsReadOnly = false

    render({ held: true })

    expect(mocks.heldRendered).toBe(true)
  })
})

describe('[TodayView] kept thread', () => {
  beforeEach(() => {
    mocks.keptThread = { id: 't1', label: 'las actas', sourceEntryId: 'yesterday', chosenAt: '2026-10-14T20:00:00Z' }
    mocks.dayLineKey = 'day-line:open:t1'
    mocks.dayLineAction = { label: 'soltar', accessibilityLabel: 'Soltar las actas', onPress: vi.fn() }
  })

  it('carries the shown kept thread when the hold completes', () => {
    render({ held: false, mood: 3 })
    act(() => { (mocks.dialProps!.onHoldComplete as () => void)() })
    expect(mocks.openEntry).toHaveBeenCalledWith({ threadId: 't1', label: 'las actas', sourceEntryId: 'yesterday' })
  })

  it.each(['absent', 'hidden', 'today', 'safety', 'read-only'])('carries nothing when the thread is %s', (state) => {
    if (state === 'absent') mocks.keptThread = null
    if (state === 'hidden') mocks.dayLineKey = 'day-line:first-day'
    if (state === 'read-only') mocks.termsReadOnly = true
    render({ held: false, safetyConcern: state === 'safety', ...(state === 'today' ? { todayEntryId: 'today' } : {}) })
    act(() => { (mocks.dialProps!.onHoldComplete as () => void)() })
    expect(mocks.openEntry).toHaveBeenCalledWith()
  })

  it('hands the kept data and drop straight from Today to the day line', () => {
    render({ held: false })
    expect(mocks.dayLineArgs).toMatchObject({ keptThread: mocks.keptThread, onDropThread: mocks.dropThread })
    expect(mocks.dayLineProps?.action).toBe(mocks.dayLineAction)
  })

  it.each(['open', 'kept-today'])('uses the resume hint while %s is showing, before and after choosing a word', (kind) => {
    mocks.dayLineKey = `day-line:${kind}:t1`
    render({ held: false, mood: 3 })
    expect(mocks.dialProps?.hintIdleText).toBe('today.dial.hint-resume')
    expect(mocks.dialProps?.hintChosenText).toBe('today.dial.hint-resume')
  })

  it('D2 keeps the drop line without offering resume once today has an entry', () => {
    render({ held: false, todayEntryId: 'today' })
    expect(mocks.dialProps?.hintChosenText).toBe('today.dial.hint-chosen')
    expect(mocks.dayLineProps?.action).toBe(mocks.dayLineAction)
    render({ held: true, todayEntryId: 'today' })
    expect(mocks.heldRendered).toBe(true)
  })

  it.each(['day-line:first-run', 'day-line:first-day', 'day-line:empty'])('does not offer resume when priority chose %s', (eventKey) => {
    mocks.dayLineKey = eventKey
    render({ held: false })
    expect(mocks.dialProps?.hintChosenText).toBe('today.dial.hint-chosen')
  })

  it('does not offer resume under safety or read-only Terms', () => {
    render({ held: false, safetyConcern: true })
    expect(mocks.dialProps?.hintChosenText).toBe('today.dial.hint-chosen')
    mocks.termsReadOnly = true
    render({ held: false })
    expect(mocks.dialProps?.hintChosenText).toBe('today.dial.hint-chosen')
  })

  it('adds no scroll surface when soltar is present', () => {
    for (const held of [false, true]) {
      const tree = render({ held })
      expect(typesIn(tree).filter((type) => SCROLL_CONTAINERS.includes(type))).toEqual([])
      act(() => tree.unmount())
    }
  })
})

describe('[TodayView] which entry it polls for a reading', () => {
  it('Given a held entry with AI reflections on, should poll it and wait on it', () => {
    render({ todayEntryId: 'e1' })
    expect(mocks.pollerAskedFor.at(-1)).toBe('e1')
    expect(mocks.heldEntryId).toBe('e1')
  })

  it('Given AI reflections off, should poll nothing', () => {
    mocks.aiEnabled = false
    render({ todayEntryId: 'e1' })
    expect(mocks.pollerAskedFor.every((id) => id === null)).toBe(true)
    expect(mocks.heldEntryId).toBeUndefined()
  })

  it('Given a safety concern, should poll nothing', () => {
    render({ todayEntryId: 'e1', safetyConcern: true })
    expect(mocks.pollerAskedFor.every((id) => id === null)).toBe(true)
    expect(mocks.heldEntryId).toBeUndefined()
  })

  it('Given a flagged entry, should poll nothing', () => {
    mocks.todayEntry = { safetyFlag: true }
    render({ todayEntryId: 'e1' })
    expect(mocks.pollerAskedFor.every((id) => id === null)).toBe(true)
    expect(mocks.heldEntryId).toBeUndefined()
  })

  it('Given today\'s entry is the held one, should hand the held view its capture time for the wait clock', () => {
    mocks.todayEntry = { id: 'e1', capturedAt: '2026-11-13T21:40:00.000Z' }
    render({ todayEntryId: 'e1' })
    expect(mocks.heldEntryCapturedAt).toBe('2026-11-13T21:40:00.000Z')
  })

  it('Given today\'s cached entry is not the held one, should hand no capture time', () => {
    mocks.todayEntry = { id: 'other', capturedAt: '2026-11-13T21:40:00.000Z' }
    render({ todayEntryId: 'e1' })
    expect(mocks.heldEntryCapturedAt).toBeUndefined()
  })

  it('Given no held entry, should poll nothing', () => {
    render({ held: false })
    expect(mocks.pollerAskedFor.every((id) => id === null)).toBe(true)
  })
})
