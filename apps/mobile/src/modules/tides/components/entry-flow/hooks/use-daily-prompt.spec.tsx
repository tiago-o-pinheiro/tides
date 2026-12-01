import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  userId: 'user-1' as string | null,
  profileLatitude: 41.3874 as number | null,
  hydrated: true,
  history: [] as { dayKey: string; promptId: string }[],
  write: vi.fn(),
  anchorRead: null as { status: 'live'; latitude: number } | null,
  selectInputs: [] as Record<string, unknown>[],
  selected: { id: 'body-02', key: 'entry.prompt.body-02' } as { id: string; key: string } | null,
}))

vi.mock('../../../../../core/services/auth', () => ({
  useAuth: () => ({
    user: mocks.userId === null ? null : { id: mocks.userId, locationLat: mocks.profileLatitude },
  }),
}))

vi.mock('../../../../../core/services/cache', () => ({
  promptHistoryCache: {
    read: () => ({ shown: mocks.history }),
    write: mocks.write,
    isHydrated: () => mocks.hydrated,
  },
}))

vi.mock('../../../../language', () => ({
  useTranslate: () => (id: string) => `t(${id})`,
}))

vi.mock('../../../lib/anchor-session', () => ({
  readAnchorSession: () => ({ settled: mocks.anchorRead !== null, read: mocks.anchorRead, place: null }),
}))

vi.mock('../../../lib/select-daily-prompt', async () => {
  const actual = await vi.importActual<typeof import('../../../lib/select-daily-prompt')>(
    '../../../lib/select-daily-prompt',
  )
  return {
    ...actual,
    selectDailyPrompt: (input: Record<string, unknown>) => {
      mocks.selectInputs.push(input)
      return mocks.selected
    },
  }
})

import { useDailyPrompt } from './use-daily-prompt'

type ProbeProps = { visible: boolean; moodSlot: number | null }

const seen: string[] = []

const Probe = (props: ProbeProps) => {
  seen.push(useDailyPrompt(props))
  return null
}

const render = (props: ProbeProps): TestRenderer.ReactTestRenderer => {
  let rendered!: TestRenderer.ReactTestRenderer
  act(() => {
    rendered = TestRenderer.create(createElement(Probe, props))
  })
  return rendered
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 9, 9, 21, 30))
  mocks.userId = 'user-1'
  mocks.profileLatitude = 41.3874
  mocks.hydrated = true
  mocks.history = []
  mocks.write.mockReset()
  mocks.anchorRead = null
  mocks.selectInputs = []
  mocks.selected = { id: 'body-02', key: 'entry.prompt.body-02' }
  seen.length = 0
})

afterEach(() => {
  vi.useRealTimers()
})

describe('[useDailyPrompt]', () => {
  it('Given the note field appears, should show the day\'s prompt from its very first frame', () => {
    render({ visible: true, moodSlot: 2 })

    expect(seen.filter((text) => text === 't(entry.note.placeholder)')).toEqual([])
    expect(seen.at(-1)).toBe('t(entry.prompt.body-02)')
  })

  it('Given the note field appears, should key the choice on the user, the local day and the mood slot', () => {
    render({ visible: true, moodSlot: 4 })

    expect(mocks.selectInputs.at(-1)).toMatchObject({
      localDayKey: '2026-10-09',
      moodSlot: 4,
      weather: null,
    })
  })

  it('Given the prompt is showing, should never swap it while the field stays visible', () => {
    const rendered = render({ visible: true, moodSlot: 2 })
    mocks.selected = { id: 'surroundings-01', key: 'entry.prompt.surroundings-01' }

    act(() => rendered.update(createElement(Probe, { visible: true, moodSlot: 3 })))

    expect(seen.at(-1)).toBe('t(entry.prompt.body-02)')
  })

  it('Given the field is reopened, should choose again for the context it reopens in', () => {
    const rendered = render({ visible: true, moodSlot: 2 })
    act(() => rendered.update(createElement(Probe, { visible: false, moodSlot: 2 })))
    mocks.selected = { id: 'body-07', key: 'entry.prompt.body-07' }

    act(() => rendered.update(createElement(Probe, { visible: true, moodSlot: 4 })))

    expect(seen.at(-1)).toBe('t(entry.prompt.body-07)')
  })

  it('Given a prompt was shown, should remember it on this device for the no-repeat window', () => {
    mocks.history = [{ dayKey: '2026-10-08', promptId: 'naming-01' }]

    render({ visible: true, moodSlot: 2 })

    expect(mocks.write).toHaveBeenCalledWith({
      shown: [
        { dayKey: '2026-10-08', promptId: 'naming-01' },
        { dayKey: '2026-10-09', promptId: 'body-02' },
      ],
    })
  })

  it('Given the history has not been read from storage yet, should never overwrite it', () => {
    mocks.hydrated = false

    render({ visible: true, moodSlot: 2 })

    expect(mocks.write).not.toHaveBeenCalled()
  })

  it('Given nothing qualifies, should keep the plain placeholder and remember nothing', () => {
    mocks.selected = null

    render({ visible: true, moodSlot: 2 })

    expect(seen.at(-1)).toBe('t(entry.note.placeholder)')
    expect(mocks.write).not.toHaveBeenCalled()
  })

  it('Given no signed-in user, should keep the plain placeholder', () => {
    mocks.userId = null

    render({ visible: true, moodSlot: 2 })

    expect(seen.at(-1)).toBe('t(entry.note.placeholder)')
    expect(mocks.selectInputs).toEqual([])
  })

  it('Given a live fix south of the equator, should read the day length there rather than at the saved place', () => {
    vi.setSystemTime(new Date(2026, 2, 16, 12))
    mocks.anchorRead = { status: 'live', latitude: -23.55 }

    render({ visible: true, moodSlot: 2 })

    expect(mocks.selectInputs.at(-1)).toMatchObject({ daylightTrend: 'shortening' })
  })

  it('Given no live fix, should read the day length at the saved place', () => {
    vi.setSystemTime(new Date(2026, 2, 16, 12))

    render({ visible: true, moodSlot: 2 })

    expect(mocks.selectInputs.at(-1)).toMatchObject({ daylightTrend: 'lengthening' })
  })

  it('Given no latitude at all, should never reach for a light prompt', () => {
    mocks.profileLatitude = null

    render({ visible: true, moodSlot: 2 })

    expect(mocks.selectInputs.at(-1)).toMatchObject({ daylightTrend: null })
  })
})
