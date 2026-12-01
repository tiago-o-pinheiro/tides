import { describe, expect, it } from 'vitest'
import { daylightTrend, dayKeyFromEpochDay, epochDayFromDayKey } from '@tides/astro'
import { JOURNAL_PROMPTS, type JournalPrompt } from '@tides/translations'
import {
  PROMPT_NO_REPEAT_MAX_DAYS,
  PROMPT_RAIN_READING_MAX_AGE_MS,
  localCalendarDayKey,
  promptSaltOf,
  rememberShownPrompt,
  selectDailyPrompt,
  type DailyPromptInput,
  type PromptWeatherReading,
  type ShownPrompt,
} from './select-daily-prompt'

const OKAY_SLOT = 2
const RESTLESS_SLOT = 3
const SAD_SLOT = 4
const BRIGHT_SLOT = 0

const SALT = promptSaltOf('user-ana')
const DAY = '2026-10-09'

const LIVE_RAIN: PromptWeatherReading = { weatherCode: 63, isLive: true, ageMs: 60_000 }

const input = (overrides: Partial<DailyPromptInput> = {}): DailyPromptInput => ({
  userSalt: SALT,
  localDayKey: DAY,
  moodSlot: OKAY_SLOT,
  weather: null,
  daylightTrend: 'flat',
  history: [],
  ...overrides,
})

const byId = new Map(JOURNAL_PROMPTS.map((prompt) => [prompt.id, prompt]))

const shiftDay = (dayKey: string, days: number): string =>
  dayKeyFromEpochDay(epochDayFromDayKey(dayKey) + days)

type Walk = readonly { dayKey: string; prompt: JournalPrompt | null }[]

const walkDays = (
  days: number,
  context: Partial<DailyPromptInput> = {},
  startDay = '2026-01-01',
): Walk => {
  const history: ShownPrompt[] = []
  const walk: { dayKey: string; prompt: JournalPrompt | null }[] = []
  for (let offset = 0; offset < days; offset += 1) {
    const dayKey = shiftDay(startDay, offset)
    const prompt = selectDailyPrompt(input({ ...context, localDayKey: dayKey, history }))
    walk.push({ dayKey, prompt })
    if (prompt !== null) history.push({ dayKey, promptId: prompt.id })
  }
  return walk
}

const repeatsWithin = (walk: Walk, windowDays: number): string[] =>
  walk.flatMap(({ dayKey, prompt }, index) => {
    if (prompt === null) return []
    const earlier = walk.slice(Math.max(0, index - windowDays), index)
    return earlier.some((day) => day.prompt?.id === prompt.id) ? [`${dayKey} ${prompt.id}`] : []
  })

describe('[selectDailyPrompt] determinism', () => {
  it('Given the same user, day and context, should return the same prompt every time', () => {
    const first = selectDailyPrompt(input())
    const again = selectDailyPrompt(input())

    expect(first).not.toBeNull()
    expect(again?.id).toBe(first?.id)
  })

  it('Given different users on the same day, should not hand everyone the same prompt', () => {
    const ids = new Set(
      Array.from({ length: 40 }, (_, index) =>
        selectDailyPrompt(input({ userSalt: promptSaltOf(`user-${index}`) }))?.id,
      ),
    )

    expect(ids.size).toBeGreaterThan(10)
  })

  it('Given the next day, should move on to another prompt', () => {
    const today = selectDailyPrompt(input())
    const tomorrow = selectDailyPrompt(
      input({
        localDayKey: shiftDay(DAY, 1),
        history: today ? [{ dayKey: DAY, promptId: today.id }] : [],
      }),
    )

    expect(tomorrow?.id).not.toBe(today?.id)
  })

  it("Given today's own earlier showing in the history, should keep today's prompt rather than avoid it", () => {
    const first = selectDailyPrompt(input())
    const reopened = selectDailyPrompt(
      input({ history: first ? [{ dayKey: DAY, promptId: first.id }] : [] }),
    )

    expect(reopened?.id).toBe(first?.id)
  })
})

describe('[selectDailyPrompt] no repeats', () => {
  it('Given a year of ordinary days, should never repeat a prompt within thirty days', () => {
    expect(repeatsWithin(walkDays(365), PROMPT_NO_REPEAT_MAX_DAYS)).toEqual([])
  })

  it('Given a year of ordinary days, should never offer the same family twice in a row', () => {
    const walk = walkDays(365)
    const sameFamily = walk.flatMap(({ dayKey, prompt }, index) => {
      const previous = walk[index - 1]?.prompt
      return previous && prompt && previous.family === prompt.family ? [dayKey] : []
    })

    expect(sameFamily).toEqual([])
  })

  it('Given a year of hard days, should keep offering a gentle prompt and never repeat one inside the shrunken window', () => {
    const walk = walkDays(365, { moodSlot: SAD_SLOT })
    const gentlePoolSize = JOURNAL_PROMPTS.filter(
      (prompt) => prompt.lowIntensitySafe && prompt.requires === 'none',
    ).length

    expect(walk.every(({ prompt }) => prompt !== null)).toBe(true)
    expect(repeatsWithin(walk, gentlePoolSize - 1)).toEqual([])
  })

  it('Given a garbled day key in the history, should ignore it rather than throw', () => {
    expect(() =>
      selectDailyPrompt(input({ history: [{ dayKey: 'not-a-day', promptId: 'body-01' }] })),
    ).not.toThrow()
  })
})

describe('[selectDailyPrompt] a hard day only gets the gentle prompts', () => {
  for (const [label, moodSlot] of [
    ['restless', RESTLESS_SLOT],
    ['sad', SAD_SLOT],
  ] as const) {
    it(`Given ${label} on many days, should only ever draw a gentle body or surroundings prompt`, () => {
      const offenders = walkDays(120, { moodSlot }).filter(
        ({ prompt }) =>
          prompt === null ||
          !prompt.lowIntensitySafe ||
          (prompt.family !== 'body' && prompt.family !== 'surroundings'),
      )

      expect(offenders).toEqual([])
    })
  }

  it('Given a bright day, should be free to draw memory, naming or contact prompts', () => {
    const families = new Set(walkDays(60, { moodSlot: BRIGHT_SLOT }).map(({ prompt }) => prompt?.family))

    expect(families.has('memory') || families.has('naming') || families.has('contact')).toBe(true)
  })
})

describe('[selectDailyPrompt] rain prompts state a fact Tides observed', () => {
  const rainIdsDrawn = (weather: PromptWeatherReading | null): Set<string> =>
    new Set(
      Array.from({ length: 400 }, (_, index) =>
        selectDailyPrompt(input({ weather, userSalt: promptSaltOf(`rain-${index}`) })),
      )
        .filter((prompt): prompt is JournalPrompt => prompt !== null && prompt.requires === 'rain')
        .map((prompt) => prompt.id),
    )

  it('Given a live, fresh rain reading, should make the rain prompts reachable', () => {
    expect(rainIdsDrawn(LIVE_RAIN).size).toBeGreaterThan(0)
  })

  it('Given no weather reading at all, should never claim it is raining', () => {
    expect(rainIdsDrawn(null).size).toBe(0)
  })

  it('Given a rain reading from the saved place rather than a live fix, should never claim it is raining', () => {
    expect(rainIdsDrawn({ ...LIVE_RAIN, isLive: false }).size).toBe(0)
  })

  it('Given a rain reading older than the freshness limit, should never claim it is raining', () => {
    expect(rainIdsDrawn({ ...LIVE_RAIN, ageMs: PROMPT_RAIN_READING_MAX_AGE_MS + 1 }).size).toBe(0)
  })

  it('Given live snow, should not count it as rain', () => {
    expect(rainIdsDrawn({ ...LIVE_RAIN, weatherCode: 73 }).size).toBe(0)
  })

  it('Given a live thunderstorm, should count it as rain', () => {
    expect(rainIdsDrawn({ ...LIVE_RAIN, weatherCode: 95 }).size).toBeGreaterThan(0)
  })
})

describe('[selectDailyPrompt] light prompts follow the day length, never the month', () => {
  const lightPromptsDrawn = (trend: DailyPromptInput['daylightTrend']): JournalPrompt[] =>
    Array.from({ length: 400 }, (_, index) =>
      selectDailyPrompt(input({ daylightTrend: trend, userSalt: promptSaltOf(`light-${index}`) })),
    ).filter(
      (prompt): prompt is JournalPrompt => prompt !== null && prompt.requires.startsWith('daylight:'),
    )

  it('Given shortening days, should only ever reach the shortening prompts', () => {
    const drawn = lightPromptsDrawn('shortening')

    expect(drawn.length).toBeGreaterThan(0)
    expect(drawn.every((prompt) => prompt.requires === 'daylight:shortening')).toBe(true)
  })

  it('Given lengthening days, should only ever reach the lengthening prompts', () => {
    const drawn = lightPromptsDrawn('lengthening')

    expect(drawn.length).toBeGreaterThan(0)
    expect(drawn.every((prompt) => prompt.requires === 'daylight:lengthening')).toBe(true)
  })

  it('Given flat days or no known latitude, should never reach a light prompt', () => {
    expect(lightPromptsDrawn('flat')).toEqual([])
    expect(lightPromptsDrawn(null)).toEqual([])
  })

  it('Given the same March week, should read lengthening in Barcelona and shortening in São Paulo', () => {
    const march = new Date('2026-03-16T12:00:00Z')

    expect(daylightTrend(march, 41.39)).toBe('lengthening')
    expect(daylightTrend(march, -23.55)).toBe('shortening')
  })

  it('Given Manaus on every day of the year, should never read a light trend', () => {
    const trends = new Set(
      Array.from({ length: 365 }, (_, index) =>
        daylightTrend(new Date(Date.UTC(2026, 0, 1 + index, 12)), -3.12),
      ),
    )

    expect([...trends]).toEqual(['flat'])
  })
})

describe('[selectDailyPrompt] the plain placeholder stays the last resort', () => {
  it('Given an empty catalog, should return null', () => {
    expect(selectDailyPrompt(input({ catalog: [] }))).toBeNull()
  })

  it('Given a catalog with nothing gentle on a hard day, should return null', () => {
    const memoryOnly = JOURNAL_PROMPTS.filter((prompt) => prompt.family === 'memory')

    expect(selectDailyPrompt(input({ catalog: memoryOnly, moodSlot: SAD_SLOT }))).toBeNull()
  })

  it('Given a single-prompt catalog, should keep returning it rather than run dry', () => {
    const single = [byId.get('body-01')!]

    expect(
      selectDailyPrompt(
        input({ catalog: single, history: [{ dayKey: shiftDay(DAY, -1), promptId: 'body-01' }] }),
      )?.id,
    ).toBe('body-01')
  })

  it('Given a garbled day key, should return null', () => {
    expect(selectDailyPrompt(input({ localDayKey: 'someday' }))).toBeNull()
  })
})

describe('[localCalendarDayKey]', () => {
  it('Given a local date, should format it as the civil day the user is living', () => {
    expect(localCalendarDayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})

describe('[rememberShownPrompt]', () => {
  it("Given a reopened field, should replace today's earlier record rather than stack a second one", () => {
    const history = [
      { dayKey: '2026-10-08', promptId: 'naming-01' },
      { dayKey: DAY, promptId: 'body-02' },
    ]

    expect(rememberShownPrompt(history, { dayKey: DAY, promptId: 'body-07' })).toEqual([
      { dayKey: '2026-10-08', promptId: 'naming-01' },
      { dayKey: DAY, promptId: 'body-07' },
    ])
  })

  it('Given records older than the no-repeat window, should let them go', () => {
    const history = [
      { dayKey: shiftDay(DAY, -PROMPT_NO_REPEAT_MAX_DAYS - 1), promptId: 'memory-01' },
      { dayKey: shiftDay(DAY, -PROMPT_NO_REPEAT_MAX_DAYS), promptId: 'memory-02' },
    ]

    expect(rememberShownPrompt(history, { dayKey: DAY, promptId: 'body-01' })).toEqual([
      { dayKey: shiftDay(DAY, -PROMPT_NO_REPEAT_MAX_DAYS), promptId: 'memory-02' },
      { dayKey: DAY, promptId: 'body-01' },
    ])
  })

  it('Given a garbled record, should drop it', () => {
    expect(
      rememberShownPrompt([{ dayKey: 'later', promptId: 'x' }], { dayKey: DAY, promptId: 'body-01' }),
    ).toEqual([{ dayKey: DAY, promptId: 'body-01' }])
  })
})
