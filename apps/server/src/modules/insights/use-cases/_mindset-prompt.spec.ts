import { describe, it, expect } from 'vitest'
import type { MindsetTokens } from '@tides/insights'
import { buildDailyPrompt, type DailyPromptInput } from '../../../services/ai/build-prompt'
import {
  isWeatherLiveAnchored,
  isWeatherPromptTrusted,
  mindsetPromptFromTokens,
  mindsetTimeOfDayFromOffset,
  mindsetTimeOfDayFromZone,
  selectDailyThread,
  themeTokensForPrompt,
  type MoodEntryRow,
} from './_mindset-prompt'

const BARCELONA_WEATHER = {
  temperatureC: 24,
  weatherCode: 3,
  cloudCoverPct: 80,
  precipitationMm: 0,
}

const HOUSE_THEME = {
  lifeArea: 'home and the ground beneath things',
  signTheme: 'the pull of unspoken tides',
  phaseTone: 'a slow release',
}

const baseTokens = (overrides: Partial<MindsetTokens>): MindsetTokens => ({
  locale: 'en',
  timeOfDay: 'morning',
  moodWord: 'restless',
  moodIntensity: 3,
  lifeArea: null,
  phaseTone: 'a slow release',
  phaseMotion: null,
  moonTheme: null,
  moonTexture: null,
  weather: null,
  lead: null,
  cuspUncertain: false,
  ...overrides,
})

describe('[dispatch-insight token mappers]', () => {
  it('Given non-Full tokens (lifeArea null, moonTheme set), should forward sign-only: lifeArea null, signTheme set', () => {
    const tokens = baseTokens({
      lifeArea: null,
      moonTheme: 'the pull of unspoken tides',
      moonTexture: 'something old rising in the chest',
    })

    const prompt = mindsetPromptFromTokens(tokens)
    expect(prompt.lifeArea).toBeNull()
    expect(prompt.signTheme).toBe('the pull of unspoken tides')
    expect(prompt.signTexture).toBe('something old rising in the chest')

    const theme = themeTokensForPrompt(tokens)
    expect(theme.lifeArea).toBeNull()
    expect(theme.signTheme).toBe('the pull of unspoken tides')
  })

  it('Given Full-tier tokens (lifeArea + moonTheme both set), should blend: both lifeArea (house) and signTheme (sign)', () => {
    const tokens = baseTokens({
      lifeArea: 'home and the ground beneath things',
      moonTheme: 'the pull of unspoken tides',
    })

    const prompt = mindsetPromptFromTokens(tokens)
    expect(prompt.lifeArea).toBe('home and the ground beneath things')
    expect(prompt.signTheme).toBe('the pull of unspoken tides')

    const theme = themeTokensForPrompt(tokens)
    expect(theme.lifeArea).toBe('home and the ground beneath things')
    expect(theme.signTheme).toBe('the pull of unspoken tides')
  })

  it('Given both lenses null, should leave lifeArea and signTheme null', () => {
    const tokens = baseTokens({ lifeArea: null, moonTheme: null })

    const prompt = mindsetPromptFromTokens(tokens)
    expect(prompt.lifeArea).toBeNull()
    expect(prompt.signTheme).toBeNull()

    const theme = themeTokensForPrompt(tokens)
    expect(theme.lifeArea).toBeNull()
    expect(theme.signTheme).toBeNull()
  })
})

describe('[selectDailyThread] — trusted weather is never dropped (depth brief §4 reversed, 2026-10-07)', () => {
  it('Given weather and a full house undercurrent, should hand the composer both', () => {
    const thread = selectDailyThread({ weather: BARCELONA_WEATHER, themeTokens: HOUSE_THEME })

    expect(thread.weather).toEqual(BARCELONA_WEATHER)
    expect(thread.themeTokens).toEqual(HOUSE_THEME)
  })

  it('Given weather and a sign-only undercurrent, should hand the composer both', () => {
    const themeTokens = { lifeArea: null, signTheme: 'tending', phaseTone: 'releasing' }

    const thread = selectDailyThread({ weather: BARCELONA_WEATHER, themeTokens })

    expect(thread.weather).toEqual(BARCELONA_WEATHER)
    expect(thread.themeTokens).toEqual(themeTokens)
  })

  it('Given no weather, should keep the undercurrent as the one secondary line', () => {
    const themeTokens = { lifeArea: null, signTheme: 'tending', phaseTone: 'releasing' }

    const thread = selectDailyThread({ weather: null, themeTokens })

    expect(thread.themeTokens).toEqual(themeTokens)
    expect(thread.weather).toBeNull()
  })

  it('Given neither weather nor sky, should leave the composer without either', () => {
    const thread = selectDailyThread({ weather: null, themeTokens: null })

    expect(thread.weather).toBeNull()
    expect(thread.themeTokens).toBeNull()
  })

  it('Given weather and the house undercurrent, buildDailyPrompt should carry the Sky line and, while gated off, no air line', () => {
    const thread = selectDailyThread({ weather: BARCELONA_WEATHER, themeTokens: HOUSE_THEME })
    const prompt = buildDailyPrompt({
      isoDate: '2026-08-18',
      intensity: 3,
      descriptor: 'restless',
      reflection: 'a full day',
      moonPhase: null,
      ...thread,
    } satisfies DailyPromptInput)

    expect(prompt).toContain('Sky: cloudy, 24°C')
    expect(prompt).not.toContain('Also in the air today:')
  })
})

describe('[mindsetTimeOfDayFromOffset]', () => {
  it('Given a UTC-morning capturedAt with a positive offset that makes it local-afternoon, should bucket to afternoon', () => {
    const capturedAt = new Date('2026-06-30T05:48:00.000Z')

    expect(mindsetTimeOfDayFromOffset(capturedAt, 8 * 3600)).toBe('afternoon')
  })

  it('Given the same UTC-morning capturedAt with zero offset, should bucket to morning', () => {
    const capturedAt = new Date('2026-06-30T05:48:00.000Z')

    expect(mindsetTimeOfDayFromOffset(capturedAt, 0)).toBe('morning')
  })
})

describe('[mindsetTimeOfDayFromZone]', () => {
  it('Given a UTC-evening capturedAt in a zone that reads it as local-afternoon, should bucket to afternoon', () => {
    const capturedAt = new Date('2026-06-30T21:00:00.000Z')

    expect(mindsetTimeOfDayFromZone(capturedAt, 'America/Sao_Paulo')).toBe('afternoon')
  })

  it('Given the same instant in UTC itself, should bucket to evening', () => {
    const capturedAt = new Date('2026-06-30T21:00:00.000Z')

    expect(mindsetTimeOfDayFromZone(capturedAt, 'UTC')).toBe('evening')
  })

  it('Given an invalid IANA zone string, should return null rather than throw', () => {
    const capturedAt = new Date('2026-06-30T21:00:00.000Z')

    expect(() => mindsetTimeOfDayFromZone(capturedAt, 'not/a-real-zone')).not.toThrow()
    expect(mindsetTimeOfDayFromZone(capturedAt, 'not/a-real-zone')).toBeNull()
  })
})

const weatherSnapshot = (
  overrides: Partial<NonNullable<MoodEntryRow['weatherSnapshot']>> = {},
): NonNullable<MoodEntryRow['weatherSnapshot']> => ({
  temperatureC: 24,
  weatherCode: 3,
  cloudCoverPct: 80,
  precipitationMm: 0,
  isLiveAnchored: false,
  isReplayFetched: false,
  ...overrides,
})

describe('[isWeatherPromptTrusted] — the composer and pattern gate, not the weekly gate', () => {
  it('Given a fresh snapshot fetched for the saved location (not live-anchored, not replayed), should trust it', () => {
    expect(
      isWeatherPromptTrusted(weatherSnapshot({ isLiveAnchored: false, isReplayFetched: false })),
    ).toBe(true)
  })

  it('Given a replayed snapshot, should not trust it, live-anchored or not', () => {
    expect(
      isWeatherPromptTrusted(weatherSnapshot({ isLiveAnchored: true, isReplayFetched: true })),
    ).toBe(false)
    expect(
      isWeatherPromptTrusted(weatherSnapshot({ isLiveAnchored: false, isReplayFetched: true })),
    ).toBe(false)
  })

  it('Given a live-anchored snapshot that was not replayed, should still trust it', () => {
    expect(
      isWeatherPromptTrusted(weatherSnapshot({ isLiveAnchored: true, isReplayFetched: false })),
    ).toBe(true)
  })

  it('Given no snapshot at all, should not trust it', () => {
    expect(isWeatherPromptTrusted(null)).toBe(false)
  })

  it('Given isReplayFetched is undefined (entries written before the flag existed), should still trust it', () => {
    const { isReplayFetched: _omit, ...rest } = weatherSnapshot()
    expect(isWeatherPromptTrusted(rest)).toBe(true)
  })

  it('Given isWeatherLiveAnchored, should stay untouched — it still requires a live fix for the weekly digest', () => {
    expect(isWeatherLiveAnchored(weatherSnapshot({ isLiveAnchored: false }))).toBe(false)
    expect(isWeatherLiveAnchored(weatherSnapshot({ isLiveAnchored: true }))).toBe(true)
  })
})
