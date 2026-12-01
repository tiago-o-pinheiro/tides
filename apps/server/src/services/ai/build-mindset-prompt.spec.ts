import { describe, expect, it } from 'vitest'
import type { SupportedLocale } from '@tides/translations'
import { Models } from '@tides/models'
import {
  buildMindsetExtractionRider,
  buildMindsetPrompt,
  buildMindsetSystemMessage,
  type MindsetPromptInput,
} from './build-mindset-prompt'
import { appendSystemSegments, buildSystemMessage, type MemoryPrompt } from './build-prompt'
import { buildLensBlock, type ReflectionLens } from './reflection-lens'
import { localeRegister } from './locale-register'

const ALL_LOCALES: readonly SupportedLocale[] = ['en', 'es',  'pt-br']

const NATIVE_REGISTER_ANCHOR: Record<SupportedLocale, string> = {
  en: 'Write in warm, plain English with short sentences and familiar words.',
  es: 'Write natively in peninsular Spanish (Spain)',
  'pt-br': 'Write in natural Brazilian Portuguese',
}

describe('[buildMindsetSystemMessage]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, should carry the locale\'s native register so the mindset is not written as a translation',
    (locale) => {
      const message = buildMindsetSystemMessage(locale)

      expect(message).toContain(NATIVE_REGISTER_ANCHOR[locale])
      expect(message).toContain(localeRegister(locale))
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, should never let the mindset assert the reader\'s gender',
    (locale) => {
      expect(buildMindsetSystemMessage(locale)).toContain(
        "The reader's gender is unknown and must never be implied",
      )
    },
  )

  it('Given pt-br, should still allow gender agreement with the day itself', () => {
    expect(buildMindsetSystemMessage('pt-br')).toContain(
      'Agreement with objects, the day or the sky is normal and expected',
    )
  })

  it('Given any locale, should ask for the informal register', () => {
    expect(buildMindsetSystemMessage('es')).toContain(', informal register.')
  })

  it('Given any locale, should ground the mindset in the one move between the hour and the word', () => {
    const message = buildMindsetSystemMessage('en')

    expect(message).toContain('The one move.')
    expect(message).toContain('An impatience at night has nowhere to go')
    expect(message).toContain('a smaller line beats a strained one')
  })

  it('Given any locale, should describe the moment, word, sky and token lines it receives', () => {
    const message = buildMindsetSystemMessage('en')

    for (const line of ['mood_word:', 'mood_intensity:', 'time_of_day, and moment:', 'sky:', 'inner_quality, life_area, phase_tone']) {
      expect(message).toContain(line)
    }
  })

  it('Given any locale, should hold the body to the word budget', () => {
    expect(buildMindsetSystemMessage('en')).toContain('30–55 words, two or three sentences, one paragraph')
  })

  it('Given any locale, should never say the degree back as a number or a mood word', () => {
    expect(buildMindsetSystemMessage('en')).toContain(
      'The degree is never said back as a number or mood word.',
    )
  })

  it('Given any locale, should keep the silence as presence and never nudge', () => {
    expect(buildMindsetSystemMessage('en')).toContain('The wordless check-in is presence, not a gap')
  })

  it('Given any locale, should keep the "sometimes" and "letting go" lines the thin path needs', () => {
    expect(buildMindsetSystemMessage('en')).toContain(
      'no sentence opening with "sometimes", no stock line about letting go',
    )
  })

  it('Given English, should not re-append the retired clarity tail', () => {
    expect(buildMindsetSystemMessage('en')).not.toContain('ENGLISH CLARITY RULE')
  })
})

const mindsetInput = (overrides: Partial<MindsetPromptInput> = {}): MindsetPromptInput => ({
  locale: 'en',
  timeOfDay: 'evening',
  moodWord: 'quiet',
  moodIntensity: 2,
  lifeArea: 'work',
  signTheme: 'steadying',
  signTexture: 'grounded',
  phaseTone: 'settling',
  weather: 'clear and cool',
  ...overrides,
})

describe('[mindset register]', () => {
  it.each(ALL_LOCALES)(
    'Given %s, should ban the mood word in every part of speech and keep it out of the title and opening clause',
    (locale) => {
      const message = buildMindsetSystemMessage(locale)

      expect(message).toContain('The title never contains the mood word or any word formed from it')
      expect(message).toContain('never in the first clause, at most once in the body')
    },
  )

  it.each(ALL_LOCALES)(
    'Given %s, should state the agent rule once',
    (locale) => {
      expect(buildMindsetSystemMessage(locale)).toContain(
        'the only agent of any verb that reaches the reader',
      )
    },
  )
})

describe('[extraction rider on the mindset path]', () => {
  const REQUEST: MemoryPrompt = { requestExtraction: true, context: null }
  const NO_REQUEST: MemoryPrompt = { requestExtraction: false, context: null }

  it('Given a memory request, should place the moodSignal-only rider before the base', () => {
    const message = buildMindsetSystemMessage('en', REQUEST)

    expect(message.startsWith(buildMindsetExtractionRider())).toBe(true)
    expect(message).toContain('{ "title": "…", "body": "…", "memory": { "moodSignal": "…" } }')
    expect(message).toBe(appendSystemSegments(buildMindsetExtractionRider(), buildMindsetSystemMessage('en')))
    expect(message).not.toContain('\n\n\n')
  })

  it('Given a context block, should produce the same message as no context block — the addendum is retired', () => {
    const withContext = buildMindsetSystemMessage('en', {
      requestExtraction: true,
      context: 'What they have been carrying lately:\n- Recurring: sleep',
    })

    expect(withContext).toBe(buildMindsetSystemMessage('en', REQUEST))
    expect(withContext).not.toContain('WHAT THEY HAVE BEEN CARRYING')
  })

  it('Given memory: { requestExtraction: false, context: null }, should produce a system message byte-identical to buildMindsetSystemMessage(locale)', () => {
    expect(buildMindsetSystemMessage('en', NO_REQUEST)).toBe(buildMindsetSystemMessage('en'))
  })

  it('Given the mindset path as dispatched (no memory request), should not carry the memory rider', () => {
    const message = buildMindsetSystemMessage('en')

    expect(message).not.toContain(buildMindsetExtractionRider())
    expect(message).not.toContain('"memory"')
  })

  it('Given a context string, buildMindsetPrompt should never carry it', () => {
    const context = 'What they have been carrying lately:\n- Recurring: sleep, work'
    const prompt = buildMindsetPrompt(mindsetInput({ memory: { requestExtraction: true, context } }))

    expect(prompt).not.toContain(context)
    expect(prompt).toBe(buildMindsetPrompt(mindsetInput()))
  })
})

describe('[buildMindsetPrompt]', () => {
  it('Given the full input, should render the receive-list fields in order and no separate weather line', () => {
    const prompt = buildMindsetPrompt(
      mindsetInput({
        moment: { weekday: 'Sunday', partOfDay: 'evening', localTime: '19:40', minutesFromSunrise: 800, minutesFromSunset: 38 },
        sky: 'overcast, 14°C, waning crescent moon',
      }),
    )

    expect(prompt).toBe(
      [
        'mood_word: "quiet"',
        'mood_intensity: felt a little (2 of 5)',
        'time_of_day: evening',
        'moment: Sunday evening, 19:40 local, just after sunset',
        'sky: overcast, 14°C, waning crescent moon',
        'inner_quality: "steadying"',
        'life_area: "work"',
        'phase_tone: "settling"',
      ].join('\n'),
    )
    expect(prompt).not.toContain('weather:')
  })

  it('Given no moment and no sky, should omit those lines rather than render them empty', () => {
    const prompt = buildMindsetPrompt(mindsetInput({ moment: null, sky: null }))

    expect(prompt).not.toContain('moment:')
    expect(prompt).not.toContain('sky:')
  })
})

describe('[lens — withdrawn from the mindset path (brief §11.8)]', () => {
  const ALL_LENSES = Models.REFLECTION_LENSES
  const NON_DEFAULT_LENSES = ALL_LENSES.filter(
    (lens): lens is Exclude<ReflectionLens, 'gestalt'> => lens !== 'gestalt',
  )
  const MEMORY_STATES: ReadonlyArray<[string, MemoryPrompt | undefined]> = [
    ['no memory', undefined],
    ['with memory', { requestExtraction: true, context: null }],
  ]

  it.each(
    ALL_LOCALES.flatMap((locale) =>
      MEMORY_STATES.map(([label, memory]) => [locale, label, memory] as const),
    ),
  )('Given %s (%s), should carry no stance block at all', (locale, _label, memory) => {
    expect(buildMindsetSystemMessage(locale, memory)).not.toContain('The stance: ')
  })

  it.each(NON_DEFAULT_LENSES)(
    'Given %s, the block that no longer reaches mindset should still reach daily',
    (lens) => {
      const block = buildLensBlock(lens)

      expect(block).not.toBeNull()
      expect(buildSystemMessage('en', undefined, lens).endsWith(block as string)).toBe(true)
      expect(buildMindsetSystemMessage('en')).not.toContain(block as string)
    },
  )

  it.each(ALL_LOCALES)('Given %s, should never produce a triple newline', (locale) => {
    expect(buildMindsetSystemMessage(locale)).not.toContain('\n\n\n')
    expect(
      buildMindsetSystemMessage(locale, { requestExtraction: true, context: null }),
    ).not.toContain('\n\n\n')
  })

  it('Given buildMindsetPrompt, should never carry stance-block text', () => {
    expect(buildMindsetPrompt(mindsetInput())).not.toContain('The stance: ')
  })
})
