import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  userId: 'u1' as string | null,
  queryData: undefined as Models.MoodEntry[] | undefined,
  cached: null as Models.MoodEntry[] | null,
  firstCheckinSaved: true,
  language: 'es' as 'es' | 'pt-br' | 'en',
  markFirstCheckinSaved: vi.fn(async () => {}),
  queryOptions: null as Record<string, unknown> | null,
  fetchFirstPage: () => Promise.resolve([]),
}))

vi.mock('@tides/react-kit', () => ({
  useQuery: (options: Record<string, unknown>) => {
    mocks.queryOptions = options
    return { data: mocks.queryData }
  },
}))
vi.mock('../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))
vi.mock('../../../core/services/cache', () => ({
  journeyCache: { read: () => mocks.cached },
}))
vi.mock('../../../core/services/prefs', () => ({
  hasFirstCheckinSaved: () => mocks.firstCheckinSaved,
  markFirstCheckinSaved: mocks.markFirstCheckinSaved,
}))
vi.mock('../../language', () => ({
  useLanguage: () => ({ language: mocks.language }),
  useTranslate: () => (key: string, replace?: Record<string, string>) =>
    replace?.thread !== undefined ? `${key}:${replace.thread}` : replace?.quote === undefined ? key : `${key}:${replace.quote}`,
}))
vi.mock('./use-local-day-now', () => ({
  useLocalDayNow: () => new Date(2026, 9, 15, 17, 30),
}))
vi.mock('./journey-list-cache', () => ({
  moodEntriesKey: (userId: string) => ['mood-entries', userId],
}))
vi.mock('./journey-pages', () => ({ fetchJourneyFirstPage: mocks.fetchFirstPage }))

const { DAY_LINE_EMPTY_EVENT_KEY, useDayLine } = await import('./use-day-line')

const entry = (id: string, day: number, reflection: string): Models.MoodEntry => {
  const capturedAt = new Date(2026, 9, day, 21, 0).toISOString()
  return {
    id,
    userId: 'u1',
    intensity: 3,
    descriptor: 'bien',
    reflection,
    capturedAt,
    createdAt: capturedAt,
    updatedAt: capturedAt,
  }
}

const YESTERDAY = entry('e14', 14, 'Paseo largo. Hacía días que no me reía tanto.')
const TODAY = entry('e15', 15, 'Primer día.')

type Args = Parameters<typeof useDayLine>[0]

const renderHook = (args: Partial<Args> = {}): ReturnType<typeof useDayLine> => {
  let captured!: ReturnType<typeof useDayLine>
  const Probe = () => {
    captured = useDayLine({ held: false, wordChosen: false, safetyConcern: false, termsReadOnly: false, ...args })
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return captured
}

describe('[useDayLine]', () => {
  beforeEach(() => {
    mocks.userId = 'u1'
    mocks.queryData = [YESTERDAY]
    mocks.cached = null
    mocks.firstCheckinSaved = true
    mocks.markFirstCheckinSaved.mockClear()
    mocks.queryOptions = null
    mocks.language = 'es'
  })

  it('Given an entry yesterday, should quote its last sentence and key the line to that entry', () => {
    expect(renderHook()).toEqual({
      text: 'today.line.yesterday:Hacía días que no me reía tanto',
      eventKey: 'day-line:yesterday:e14',
      firstCheckinSaved: true,
      action: undefined,
    })
  })

  it('Given the Journey already holds the entries, should read the same query instead of a new request', () => {
    renderHook()

    expect(mocks.queryOptions).toMatchObject({
      queryKey: ['mood-entries', 'u1'],
      queryFn: mocks.fetchFirstPage,
      enabled: true,
    })
  })

  it('Given no signed-in user, should never fetch', () => {
    mocks.userId = null

    renderHook()

    expect(mocks.queryOptions).toMatchObject({ enabled: false })
  })

  it('Given the query has no data yet, should read the list the Journey kept on this phone', () => {
    mocks.queryData = undefined
    mocks.cached = [YESTERDAY]

    expect(renderHook().eventKey).toBe('day-line:yesterday:e14')
  })

  it('Given nothing is known about earlier days, should render an empty line under one stable key', () => {
    mocks.queryData = undefined

    expect(renderHook({ held: true })).toEqual({
      text: '',
      eventKey: DAY_LINE_EMPTY_EVENT_KEY,
      firstCheckinSaved: true,
      action: undefined,
    })
  })

  it('Given no check-in saved yet and no word chosen, should ask for the word first', () => {
    mocks.firstCheckinSaved = false
    mocks.queryData = []

    expect(renderHook()).toEqual({
      text: 'today.first-run.unsaved.no-word',
      eventKey: 'day-line:first-run',
      firstCheckinSaved: false,
      action: undefined,
    })
  })

  it('Given no check-in saved yet and a word chosen, should ask for the hold', () => {
    mocks.firstCheckinSaved = false
    mocks.queryData = []

    expect(renderHook({ wordChosen: true })).toEqual({
      text: 'today.first-run.unsaved',
      eventKey: 'day-line:first-run:word',
      firstCheckinSaved: false,
      action: undefined,
    })
  })

  it.each([
    ['es', 'Paseo largo. ¿Cuándo vuelvo?', '¿Cuándo vuelvo?'],
    ['pt-br', 'Passeio longo. Será que volto…', 'Será que volto…'],
    ['es', 'Paseo largo. Hacía días que no me reía tanto.', 'Hacía días que no me reía tanto'],
    ['en', 'Long walk. It had been days since I laughed.', 'It had been days since I laughed.'],
  ] as const)('Given a %s quote %s, should hand the frame the quote without a doubled full stop', (language, reflection, shown) => {
    mocks.language = language
    mocks.queryData = [{ ...YESTERDAY, reflection }]

    expect(renderHook().text).toBe(`today.line.yesterday:${shown}`)
  })

  it('Given the first entry ever was just saved, should close the first day', () => {
    mocks.queryData = [TODAY]

    expect(renderHook({ held: true })).toEqual({
      text: 'today.line.first-day',
      eventKey: 'day-line:first-day',
      firstCheckinSaved: true,
      action: undefined,
    })
  })

  it('Given a returning account on a phone that has never saved, should quote yesterday instead of asking for the first hold', () => {
    mocks.firstCheckinSaved = false

    expect(renderHook()).toEqual({
      text: 'today.line.yesterday:Hacía días que no me reía tanto',
      eventKey: 'day-line:yesterday:e14',
      firstCheckinSaved: true,
      action: undefined,
    })
  })

  it('Given a returning account read from the list kept on this phone, should count its earlier days as saved', () => {
    mocks.firstCheckinSaved = false
    mocks.queryData = undefined
    mocks.cached = [YESTERDAY]

    expect(renderHook().firstCheckinSaved).toBe(true)
  })

  it('Given a returning account on a phone that has never saved, should remember on this phone that the person has saved', () => {
    mocks.firstCheckinSaved = false

    renderHook()

    expect(mocks.markFirstCheckinSaved).toHaveBeenCalledTimes(1)
  })

  it("Given the only entry is today's, should not count it as an earlier save", () => {
    mocks.firstCheckinSaved = false
    mocks.queryData = [TODAY]

    expect(renderHook({ wordChosen: true })).toEqual({
      text: 'today.first-run.unsaved',
      eventKey: 'day-line:first-run:word',
      firstCheckinSaved: false,
      action: undefined,
    })
    expect(mocks.markFirstCheckinSaved).not.toHaveBeenCalled()
  })

  it('Given this phone already holds the first check-in, should not write it again', () => {
    renderHook()

    expect(mocks.markFirstCheckinSaved).not.toHaveBeenCalled()
  })

  it('shows a kept thread with only the four day-line values', () => {
    const keptThread = { id: 't1', label: 'las actas', sourceEntryId: TODAY.id, chosenAt: TODAY.capturedAt }
    const result = renderHook({ keptThread })
    expect(result).toEqual({
      text: 'today.line.kept:las actas', eventKey: 'day-line:kept-today:t1', firstCheckinSaved: true, action: undefined,
    })
    expect(Object.keys(result)).toHaveLength(4)
  })

  it('offers the immediate drop on an open thread with its descriptive a11y label', () => {
    const onDropThread = vi.fn(async () => true)
    const keptThread = { id: 't1', label: 'las actas', sourceEntryId: YESTERDAY.id, chosenAt: YESTERDAY.capturedAt }
    const result = renderHook({ keptThread, onDropThread })
    expect(result.text).toBe('today.line.open:las actas')
    expect(result.action).toMatchObject({ label: 'today.line.open.drop', accessibilityLabel: 'today.line.open.drop.a11y:las actas' })
    result.action!.onPress()
    expect(onDropThread).toHaveBeenCalledTimes(1)
  })

  it('D2 keeps the open line and drop action on a separately written day', () => {
    mocks.queryData = [TODAY, YESTERDAY]
    const keptThread = { id: 't1', label: 'las actas', sourceEntryId: YESTERDAY.id, chosenAt: TODAY.capturedAt }
    const result = renderHook({ held: true, keptThread, todayEntryId: TODAY.id, onDropThread: async () => true })
    expect(result.eventKey).toBe('day-line:open:t1')
    expect(result.action).toBeDefined()
  })

  it('safety hides both the kept line and the drop action', () => {
    const keptThread = { id: 't1', label: 'las actas', sourceEntryId: YESTERDAY.id, chosenAt: YESTERDAY.capturedAt }
    const result = renderHook({ keptThread, safetyConcern: true, onDropThread: async () => true })
    expect(result.text).toBe('')
    expect(result.action).toBeUndefined()
  })

  it('does not offer a thread mutation while Terms are read-only', () => {
    const keptThread = { id: 't1', label: 'las actas', sourceEntryId: YESTERDAY.id, chosenAt: YESTERDAY.capturedAt }
    expect(renderHook({ keptThread, termsReadOnly: true, onDropThread: async () => true }).action).toBeUndefined()
  })
})
