import { describe, it, expect } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import { Models } from '@tides/models'
import {
  DAILY_SYSTEM_BASE,
  buildDailyExtractionRider,
  buildDailyPrompt,
  buildSystemMessage,
  buildWeeklySystemMessage,
  type DailyPromptInput,
  type MemoryPrompt,
} from './build-prompt'
import { buildLensBlock, type ReflectionLens } from './reflection-lens'
import { localeRegister } from './locale-register'

const ALL_LOCALES: readonly SupportedLocale[] = ['en', 'es',  'pt-br']

const NATIVE_REGISTER_ANCHOR: Record<SupportedLocale, string> = {
  en: 'Write in warm, plain English with short sentences and familiar words.',
  es: 'Write natively in peninsular Spanish (Spain)',
  'pt-br': 'Write in natural Brazilian Portuguese',
}

const dailyInput = (overrides: Partial<DailyPromptInput> = {}): DailyPromptInput => ({
  isoDate: '2026-08-07',
  intensity: 4,
  descriptor: 'inquieto',
  reflection: 'the day would not settle',
  weather: { temperatureC: 24, weatherCode: 3, cloudCoverPct: 80, precipitationMm: 0 },
  moonPhase: { phase: 'waning-gibbous', illumination: 0.7 },
  themeTokens: { lifeArea: 'home and family', signTheme: 'tending', phaseTone: 'releasing' },
  ...overrides,
})

describe('[buildSystemMessage]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, should carry the locale\'s native register so the daily insight is not written as a translation',
    (locale) => {
      const message = buildSystemMessage(locale)

      expect(message).toContain(NATIVE_REGISTER_ANCHOR[locale])
      expect(message).toContain(localeRegister(locale))
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, should never let the daily insight assert the reader\'s gender',
    (locale) => {
      expect(buildSystemMessage(locale)).toContain(
        "The reader's gender is unknown and must never be implied",
      )
    },
  )

  it('Given es, should still allow gender agreement with the day itself', () => {
    expect(buildSystemMessage('es')).toContain(
      'Agreement with objects, the day or the sky is normal and expected',
    )
  })

  it('Given any locale, should name the one move and the stranger test', () => {
    const message = buildSystemMessage('en')

    expect(message).toContain('The one move.')
    expect(message).toContain('with no causal arrow')
    expect(message).toContain('false for a stranger')
  })

  it('Given any locale, should describe every input line the user message can carry', () => {
    const message = buildSystemMessage('en')

    for (const line of ['Moment:', 'Word they chose', 'Their reflection', 'Sky:', 'Since their last entry', 'Their own recent pattern']) {
      expect(message).toContain(line)
    }
  })

  it('Given any locale, should treat the degree as a degree, never a mood', () => {
    expect(buildSystemMessage('en')).toContain('a degree, not a mood')
  })

  it('Given any locale, should hold the body to the word budget', () => {
    expect(buildSystemMessage('en')).toContain('60–110 words')
    expect(buildSystemMessage('en')).toContain('felt barely or a little is a quieter 60–75 words; felt very much may carry 90–110')
  })

  it('Given any locale, should keep the astrology invisible and ban "energy"', () => {
    const message = buildSystemMessage('en')

    expect(message).toContain('Never a sign, planet, transit, stars, universe, cosmos, or "energy", in any language.')
  })

  it('Given any locale, should forbid streaks and counts on the pattern line', () => {
    expect(buildSystemMessage('en')).toContain(
      'never count days or entries, never "you haven\'t", no streak, routine or consistency.',
    )
  })

  it('Given any locale, should state the agent rule once', () => {
    expect(buildSystemMessage('en')).toContain(
      '"You" is the only agent of any verb that reaches the reader;',
    )
  })

  it('Given any locale, should carry the exemplars as shape, not content', () => {
    const message = buildSystemMessage('en')

    expect(message).toContain('Exemplars, shape not content.')
    expect(message.split('\nInput: ').length - 1).toBe(4)
  })

  it('Given any locale, should stay inside the word budget without a lens (base 950 + rider 220 + the locale register)', () => {
    expect(buildSystemMessage('en', { requestExtraction: true, context: null }).split(/\s+/).length).toBeLessThanOrEqual(1300)
  })

  it('Given any locale, should no longer describe an "Also in the air today" line', () => {
    expect(buildSystemMessage('en')).not.toContain('Also in the air today')
  })

  it('Given no memory, should equal the base alone', () => {
    expect(buildSystemMessage('en')).toBe(DAILY_SYSTEM_BASE('en'))
  })
})

describe('[buildWeeklySystemMessage]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, should carry the locale\'s native register so the weekly reflection is not written as a translation',
    (locale) => {
      const message = buildWeeklySystemMessage(locale)

      expect(message).toContain(localeRegister(locale))
    },
  )

  it('Given any locale, should stay on the pre-depth-rework weekly prompt, not the daily depth prompt', () => {
    const message = buildWeeklySystemMessage('en')

    expect(message).toContain('Tone rules:')
    expect(message).toContain('80–120 words')
    expect(message).not.toContain('THE THREE MOVES')
  })

  it.each(ALL_LOCALES)(
    'Given %s, should carry its own week-anchored frequency-adverb ban (live sweep: "A veces", "Às vezes" opened weekly bodies)',
    (locale) => {
      const message = buildWeeklySystemMessage(locale)

      expect(message).toContain('- Never open a sentence with a frequency adverb — "sometimes"')
      expect(message).toContain('Speak of this week and these days — no others.')
      expect(message).not.toContain('Speak of this day, this night — no other.')
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, should carry the same subject-of-the-verb rule as daily and mindset (check 23 parity)',
    (locale) => {
      const message = buildWeeklySystemMessage(locale)

      expect(message).toContain(
        'nothing else is ever the subject of a verb that reaches them',
      )
      expect(message).toContain(
        'The test is mechanical — if the subject of a verb is anything but the person',
      )
      expect(message).not.toContain('Never make a body part or an abstraction the grammatical actor')
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, should ban "energy" in its own bullet rather than inside the astrology slash-list',
    (locale) => {
      const message = buildWeeklySystemMessage(locale)

      expect(message).toContain('stars / the universe / the cosmos."')
      expect(message).not.toContain('the universe / energy /')
      expect(message).toContain(
        '- Use the word "energy" — energía, energia — for anything at all, including its',
      )
    },
  )
})

describe('[buildDailyPrompt]', () => {
  it('Given weather, should render the sky as words with the moon, never a WMO number', () => {
    const prompt = buildDailyPrompt(dailyInput())

    expect(prompt).toContain('Sky: cloudy, 24°C, waning gibbous moon')
    expect(prompt).not.toContain('wmo')
    expect(prompt).not.toContain('Weather around them')
  })

  it('Given no weather, should still carry the moon on the Sky line', () => {
    expect(buildDailyPrompt(dailyInput({ weather: null }))).toContain('Sky: waning gibbous moon')
  })

  it('Given no weather and no moon, should carry no Sky line at all', () => {
    expect(buildDailyPrompt(dailyInput({ weather: null, moonPhase: null }))).not.toContain('Sky:')
  })

  it('Given the entry, should carry the word with its degree and the reflection, and no UTC date', () => {
    const prompt = buildDailyPrompt(dailyInput({ weather: null }))

    expect(prompt).toContain('Word they chose: "inquieto" — felt a lot (4 of 5)')
    expect(prompt).toContain('Their reflection: "the day would not settle"')
    expect(prompt).not.toContain('Date:')
    expect(prompt).not.toContain('2026-08-07')
    expect(prompt).not.toContain('Mood:')
  })

  it('Given theme tokens, should carry the Sky line and never the "Also in the air today" line while it is gated off', () => {
    const prompt = buildDailyPrompt(dailyInput())

    expect(prompt).toContain('Sky: cloudy, 24°C')
    expect(prompt).not.toContain('Also in the air today:')
    expect(prompt).not.toContain('A quiet undercurrent today')
  })

  it('Given es, should render the sky, the moon and the since-last facts in Spanish', () => {
    const prompt = buildDailyPrompt(
      dailyInput({
        locale: 'es',
        sinceLast: { daysAgo: 9, temperatureDeltaC: -6, conditionChange: { from: 'clear', to: 'cloud' }, sunsetDrift: null },
      }),
    )

    expect(prompt).toContain('Sky: nublado, 24°C, luna gibosa menguante')
    expect(prompt).toContain('Since their last entry (hace 9 días): 6 °C más frío que la última vez, ahora nublado, despejado la última vez')
  })

  it('Given a moment, should open the prompt with it', () => {
    const prompt = buildDailyPrompt(
      dailyInput({
        moment: {
          weekday: 'Sunday',
          partOfDay: 'evening',
          localTime: '19:40',
          minutesFromSunrise: 800,
          minutesFromSunset: 38,
        },
      }),
    )

    expect(prompt.startsWith('Moment: Sunday evening, 19:40 local, just after sunset\n')).toBe(true)
  })

  it('Given since-last and pattern facts, should place them after the Sky line, in that order', () => {
    const prompt = buildDailyPrompt(
      dailyInput({
        sinceLast: { daysAgo: 9, temperatureDeltaC: -6, conditionChange: null, sunsetDrift: null },
        pattern: { sameWord: { daysAgo: 9, alsoPartOfDay: null, alsoCondition: null }, intensityTrend: null, monthKeyword: null },
      }),
    )

    const skyIdx = prompt.indexOf('Sky:')
    const sinceIdx = prompt.indexOf('Since their last entry (9 days ago): 6 °C colder than last time')
    const patternIdx = prompt.indexOf('Their own recent pattern: last chose this word 9 days ago')

    expect(sinceIdx).toBeGreaterThan(skyIdx)
    expect(patternIdx).toBeGreaterThan(sinceIdx)
    expect(prompt).not.toContain('Also in the air today:')
  })

  it('Given no weather, should keep the closing instruction intact so the brief is whole', () => {
    const prompt = buildDailyPrompt(dailyInput({ weather: null }))

    expect(prompt).toContain('One title, one paragraph, about this day only.')
    expect(prompt).toContain('would be false for a stranger')
  })

  it('Given no theme tokens, should leave the model nothing to speak an undercurrent from', () => {
    expect(buildDailyPrompt(dailyInput({ themeTokens: null }))).not.toContain('Also in the air today:')
  })

  it('Given no weather and no reflection text, should say the reflection is absent rather than drop the line', () => {
    expect(buildDailyPrompt(dailyInput({ weather: null, reflection: '  ' }))).toContain(
      'Their reflection: (none)',
    )
  })

  it('Given a rendered memory block, should never carry it in the user message any more', () => {
    const context = 'What they have been carrying lately:\n- Recurring: sleep, work'
    const prompt = buildDailyPrompt(dailyInput({ memory: { requestExtraction: true, context } }))

    expect(prompt).not.toContain('What they have been carrying lately')
    expect(prompt).toBe(buildDailyPrompt(dailyInput()))
  })
})

describe('[extraction rider]', () => {
  const REQUEST: MemoryPrompt = {
    requestExtraction: true,
    context: 'What they have been carrying lately:\n- Recurring: sleep, work',
  }
  const NO_REQUEST: MemoryPrompt = { requestExtraction: false, context: null }

  it('Given a memory request, should carry the three-key shape and the two English key lists', () => {
    const rider = buildDailyExtractionRider()

    expect(rider).toContain('"memory": {"moodSignal": "…", "themes": ["…"], "keywords": ["…"], "openThread": null}')
    expect(rider).toContain('heavy-but-settling, heavy-and-holding')
    expect(rider).toContain('belonging, closeness, conflict')
    expect(rider).toContain('are English keys compared as plain strings')
    expect(rider).toContain('is never an open thread')
  })

  it('Given extraction requested, should place the rider before the insight instructions', () => {
    const message = buildSystemMessage('en', { requestExtraction: true, context: null })

    expect(message.startsWith(buildDailyExtractionRider())).toBe(true)
    expect(message.indexOf('The one move.')).toBeGreaterThan(message.indexOf('"memory"'))
    expect(message).not.toContain('\n\n\n')
  })

  it('Given a context block, should produce the same system message as no context block — the addendum is retired', () => {
    const withContext = buildSystemMessage('en', REQUEST)

    expect(withContext).toBe(buildSystemMessage('en', { requestExtraction: true, context: null }))
    expect(withContext).not.toContain('WHAT THEY HAVE BEEN CARRYING')
  })

  it('Given memory: { requestExtraction: false, context: null }, should produce a system message byte-identical to buildSystemMessage(locale)', () => {
    expect(buildSystemMessage('en', NO_REQUEST)).toBe(buildSystemMessage('en'))
  })

  it.each(['en', 'es', 'pt-br'] as const)(
    'Given the daily path as dispatched (no memory request), should not ask for a memory key in %s',
    (locale) => {
      const message = buildSystemMessage(locale, undefined, 'gestalt')

      expect(message).not.toContain(buildDailyExtractionRider())
      expect(message).not.toContain('"memory"')
    },
  )
})

describe('[lens composition — Commit 2]', () => {
  const ALL_LENSES = Models.REFLECTION_LENSES
  const NON_DEFAULT_LENSES = ALL_LENSES.filter(
    (lens): lens is Exclude<ReflectionLens, 'gestalt'> => lens !== 'gestalt',
  )
  const MEMORY_STATES: ReadonlyArray<[string, MemoryPrompt | undefined]> = [
    ['no memory', undefined],
    ['with memory', { requestExtraction: true, context: null }],
  ]
  const GRID: Array<[ReflectionLens, string, MemoryPrompt | undefined]> = ALL_LENSES.flatMap((lens) =>
    MEMORY_STATES.map(([label, memory]): [ReflectionLens, string, MemoryPrompt | undefined] => [
      lens,
      label,
      memory,
    ]),
  )

  it.each(ALL_LOCALES)(
    'Given gestalt and no memory, should equal buildSystemMessage(locale) byte-for-byte (%s)',
    (locale) => {
      expect(buildSystemMessage(locale, undefined, 'gestalt')).toBe(buildSystemMessage(locale))
    },
  )

  it.each(ALL_LOCALES)(
    'Given gestalt and memory requested, should equal the Phase 2 premium string byte-for-byte (%s)',
    (locale) => {
      const memory: MemoryPrompt = { requestExtraction: true, context: null }
      expect(buildSystemMessage(locale, memory, 'gestalt')).toBe(buildSystemMessage(locale, memory))
    },
  )

  it.each(GRID)('Given %s (%s), should never contain "The stance:" twice', (lens, _label, memory) => {
    const message = buildSystemMessage('en', memory, lens)
    const occurrences = message.split('The stance: ').length - 1
    expect(occurrences).toBeLessThanOrEqual(1)
  })

  it.each(NON_DEFAULT_LENSES.flatMap((lens) => ALL_LOCALES.map((locale) => [lens, locale] as const)))(
    'Given %s without memory (%s), should contain the lens block but not the memory key',
    (lens, locale) => {
      const message = buildSystemMessage(locale, undefined, lens)
      expect(message).toContain('The stance: ')
      expect(message).not.toContain('"memory"')
    },
  )

  it.each(NON_DEFAULT_LENSES)(
    'Given %s with memory, should order extraction rider -> baseline -> lens',
    (lens) => {
      const memory: MemoryPrompt = { requestExtraction: true, context: null }
      const message = buildSystemMessage('en', memory, lens)

      const riderIdx = message.indexOf('third key, "memory"')
      const movesIdx = message.indexOf('The one move.')
      const stanceIdx = message.indexOf('The stance: ')

      expect(riderIdx).toBeGreaterThanOrEqual(0)
      expect(riderIdx).toBeLessThan(message.indexOf('You receive:'))
      expect(movesIdx).toBeGreaterThan(riderIdx)
      expect(stanceIdx).toBeGreaterThan(movesIdx)
    },
  )

  it.each(GRID)('Given %s (%s), should never produce a triple newline', (lens, _label, memory) => {
    const message = buildSystemMessage('en', memory, lens)
    expect(message).not.toContain('\n\n\n')
  })

  it('Given buildDailyPrompt, should never carry stance-block text — the lens is system text only', () => {
    expect(buildDailyPrompt(dailyInput())).not.toContain('The stance: ')
  })

  it.each(NON_DEFAULT_LENSES)('Given %s, weekly should contain its block', (lens) => {
    expect(buildWeeklySystemMessage('en', lens)).toContain('The stance: ')
  })

  it.each(ALL_LOCALES)(
    'Given weekly, (locale) should equal (locale, "gestalt") byte-for-byte (%s)',
    (locale) => {
      expect(buildWeeklySystemMessage(locale)).toBe(buildWeeklySystemMessage(locale, 'gestalt'))
    },
  )

  it.each(NON_DEFAULT_LENSES)(
    'Given %s, the block appended to daily and weekly should be the same string as buildLensBlock',
    (lens) => {
      const block = buildLensBlock(lens)
      expect(block).not.toBeNull()

      const daily = buildSystemMessage('en', undefined, lens)
      const weekly = buildWeeklySystemMessage('en', lens)

      expect(daily.endsWith(block as string)).toBe(true)
      expect(weekly.endsWith(block as string)).toBe(true)
    },
  )
})
