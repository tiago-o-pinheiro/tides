import { describe, expect, it } from 'vitest'
import { REFLECTION_MAX_LENGTH } from '@tides/models'
import { WEEKLY_REFLECTIONS_CHAR_BUDGET, fitReflectionsToBudget } from './weekly-reflection-budget'
import { buildWeeklyPrompt, type WeeklyPromptInput } from './build-prompt'

const prose = (length: number, seed = 'Hoy acepté para no tener la conversación. '): string =>
  seed.repeat(Math.ceil(length / seed.length)).slice(0, length).trimEnd()

const totalLength = (texts: readonly string[]): number =>
  texts.reduce((sum, text) => sum + text.length, 0)

describe('[fitReflectionsToBudget]', () => {
  it('Given a week of reflections a shipped build could write, should read every one whole', () => {
    const week = Array.from({ length: 7 }, (_, day) => prose(500, `Día ${day}: una tarde tranquila. `))

    expect(fitReflectionsToBudget(week)).toEqual(week)
  })

  it('Given one long reflection in an otherwise quiet week that fits, should read it whole', () => {
    const week = [prose(3000), 'a quiet day', '', 'tired']

    expect(fitReflectionsToBudget(week)).toEqual(week)
  })

  it('Given a week of reflections at the limit, should hold the week to the budget', () => {
    const week = Array.from({ length: 7 }, () => prose(REFLECTION_MAX_LENGTH))

    const fitted = fitReflectionsToBudget(week)

    expect(totalLength(fitted)).toBeLessThanOrEqual(WEEKLY_REFLECTIONS_CHAR_BUDGET)
  })

  it('Given a week over the budget, should keep the short reflections whole and shorten only the long ones', () => {
    const week = ['a quiet day', prose(4000), 'tired but fine', prose(2500)]

    const [quiet, longest, tired, long] = fitReflectionsToBudget(week)

    expect(quiet).toBe('a quiet day')
    expect(tired).toBe('tired but fine')
    expect(longest?.endsWith('…')).toBe(true)
    expect(long?.endsWith('…')).toBe(true)
    expect(totalLength([quiet ?? '', longest ?? '', tired ?? '', long ?? ''])).toBeLessThanOrEqual(
      WEEKLY_REFLECTIONS_CHAR_BUDGET,
    )
  })

  it('Given a shortened reflection, should keep its own opening and end on a whole word', () => {
    const long = prose(REFLECTION_MAX_LENGTH)

    const [fitted] = fitReflectionsToBudget([long], 400)

    const kept = (fitted ?? '').slice(0, -1)
    expect(long.startsWith(kept)).toBe(true)
    expect(long.charAt(kept.length)).toMatch(/\s/)
  })

  it('Given a cut that would land inside an emoji, should not split it', () => {
    const text = `${'a'.repeat(399)}🌙${'b'.repeat(400)}`

    const [fitted] = fitReflectionsToBudget([text], 401)

    expect(fitted).toBe(`${'a'.repeat(399)}…`)
  })
})

describe('[buildWeeklyPrompt] a week of long reflections', () => {
  const entry = (isoDate: string, reflection: string) => ({
    isoDate,
    intensity: 3,
    descriptor: 'sereno',
    reflection,
    weather: null,
    moonPhase: null,
    themeTokens: null,
  })

  const week = (reflections: readonly string[]): WeeklyPromptInput => ({
    isoStart: '2026-10-12',
    isoEnd: '2026-10-18',
    avgIntensity: 3,
    daysWithEntries: reflections.length,
    entries: reflections.map((reflection, day) => entry(`2026-10-${12 + day}`, reflection)),
  })

  it('Given short reflections, should quote each one whole as before', () => {
    const prompt = buildWeeklyPrompt(week(['  the train was late  ', 'a calmer evening']))

    expect(prompt).toContain('    reflection: "the train was late"')
    expect(prompt).toContain('    reflection: "a calmer evening"')
  })

  it('Given seven reflections at the limit, should carry no more reflection text than the budget', () => {
    const longest = prose(REFLECTION_MAX_LENGTH)

    const prompt = buildWeeklyPrompt(week(Array.from({ length: 7 }, () => longest)))

    const quoted = [...prompt.matchAll(/ {4}reflection: "([^"]*)"/g)].map((match) => match[1] ?? '')
    expect(quoted).toHaveLength(7)
    expect(totalLength(quoted)).toBeLessThanOrEqual(WEEKLY_REFLECTIONS_CHAR_BUDGET)
  })
})
