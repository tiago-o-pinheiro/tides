import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { buildExtractionPrompt, buildExtractionSystemMessage, writtenInFrom } from './build-extraction-prompt'

describe('[buildExtractionSystemMessage]', () => {
  it('Given no arguments, should return a fixed, non-empty system message every time', () => {
    const first = buildExtractionSystemMessage()
    const second = buildExtractionSystemMessage()

    expect(first.length).toBeGreaterThan(0)
    expect(first).toBe(second)
  })

  it('Given the message, should instruct a JSON-only, memory-shaped output', () => {
    const message = buildExtractionSystemMessage()

    expect(message).toContain('{"memory":{"moodSignal":null,"themes":[],"keywords":[],"openThread":null}}')
  })

  // The dead-key defect, ported from the daily rider (build-prompt.spec.ts).
  // groupOpenThreads matches normalised English, so a key persisted in the
  // reader's language matches nothing and that entry drops out of thread
  // identity. The cause is generation order, not comprehension: "keywords" sat
  // first, generated straight off a Spanish entry with nothing English emitted
  // yet. Placed third, after two fields whose values are copied out of printed
  // English lists, it inherits their language. Both the shape line and the
  // field list have to agree, or the model follows whichever it read last.
  it('Given the message, should generate keywords after the two English-valued list fields', () => {
    const message = buildExtractionSystemMessage()

    expect(message.indexOf('- "keywords"')).toBeGreaterThan(message.indexOf('- "themes"'))
    expect(message.indexOf('- "keywords"')).toBeGreaterThan(message.indexOf('- "moodSignal"'))
    expect(message.indexOf('- "openThread"')).toBeGreaterThan(message.indexOf('- "keywords"'))
    expect(message).toContain('filled in the order they are listed here')
    expect(message).toContain('return "themes": [], "keywords": [], "openThread"')
  })

  it('Given the keywords field, should carry the short imperative rather than a bare style rule', () => {
    const message = buildExtractionSystemMessage()

    expect(message).toContain('You have just filled two fields with English keys')
    expect(message).toContain('compared as a plain string against the keys kept from other entries')
    expect(message).toContain('"sleep", never "sue\u00f1o"')
    expect(message).not.toContain('Write them in English, whatever')
  })

  // The cost of the reorder, measured and paid for. With "keywords" moved down
  // next to "openThread", the three never-pairs that carry the English rule
  // ("sleep", never "sue\u00f1o") sit directly above a field that has to come out
  // in the reader's language, and three of eighteen non-English threads came
  // back in English. The hinge is the smallest thing that turns the language
  // round again at the point of generation: 0 of 24 after it, dead keys held.
  it('Given the open-thread field, should turn the language back at the point of use', () => {
    const message = buildExtractionSystemMessage()

    expect(message).toContain('- "openThread": back into their language for this one.')
    expect(message.indexOf('back into their language')).toBeGreaterThan(
      message.indexOf('- "keywords"'),
    )
  })

  it('Given the message, should ban reasoning about when the entry happened', () => {
    const message = buildExtractionSystemMessage()

    expect(message).toContain('never reason or write in terms of')
  })

  // openthread-yield-assessment.md §4.1 move 1: eligibility must settle before
  // the model reads the label's rendering rules, or those rules leak backwards
  // and are read as eligibility constraints — the defect that produced five
  // null openThreads out of five live-fire entries. The ordering is the fix.
  // reflection-lens.brief-guard.spec.ts cannot catch a regression here: a
  // transposition applied to §12.2 and to the prompt alike stays byte-identical
  // and green, and the symptom is a premium card that quietly stops appearing.
  it('Given the message, should place the open-thread decision block before the label shape', () => {
    const message = buildExtractionSystemMessage()

    expect(message).toContain('DECIDE ON THE THING')
    expect(message).toContain('{"label":"')
    expect(message.indexOf('DECIDE ON THE THING')).toBeLessThan(message.indexOf('{"label":"'))
  })
})

describe('[buildExtractionPrompt]', () => {
  it('Given a reflection, should emit exactly two lines', () => {
    const prompt = buildExtractionPrompt({
      descriptor: 'restless',
      intensity: 3,
      reflection: 'lost my job today and I do not know what comes next',
      writtenIn: null,
    })

    expect(prompt.split('\n')).toHaveLength(2)
  })

  it('Given a reflection, should carry the mood, the word, and the quoted reflection', () => {
    const prompt = buildExtractionPrompt({
      descriptor: 'restless',
      intensity: 3,
      reflection: 'lost my job today',
      writtenIn: null,
    })

    expect(prompt).toBe(
      'Word the user picked: "restless" — felt somewhat (3 of 5)\nTheir reflection: "lost my job today"',
    )
  })

  it('Given an empty reflection, should emit the (none) convention', () => {
    const prompt = buildExtractionPrompt({ descriptor: 'calm', intensity: 1, reflection: '', writtenIn: null })

    expect(prompt).toBe('Word the user picked: "calm" — felt barely (1 of 5)\nTheir reflection: (none)')
  })

  it('Given a whitespace-only reflection, should also emit the (none) convention', () => {
    const prompt = buildExtractionPrompt({ descriptor: 'calm', intensity: 1, reflection: '   ', writtenIn: null })

    expect(prompt).toBe('Word the user picked: "calm" — felt barely (1 of 5)\nTheir reflection: (none)')
  })

  it('Given the reflection has leading/trailing whitespace, should trim it before quoting', () => {
    const prompt = buildExtractionPrompt({
      descriptor: 'heavy',
      intensity: 4,
      reflection: '  a hard day  ',
      writtenIn: null,
    })

    expect(prompt).toContain('Their reflection: "a hard day"')
  })

  it('Given the prompt, should never carry a Date: line', () => {
    const prompt = buildExtractionPrompt({ descriptor: 'calm', intensity: 1, reflection: '', writtenIn: null })

    expect(prompt).not.toContain('Date:')
  })

  it.each([
    ['en', 'English'],
    ['es', 'Spanish (es-ES)'],
    ['pt-br', 'Brazilian Portuguese'],
  ] as const)('Given they write in %s, should open with the language line', (writtenIn, languageName) => {
    const prompt = buildExtractionPrompt({ descriptor: 'triste', intensity: 3, reflection: 'o Rafa não respondeu', writtenIn })

    expect(prompt.split('\n')).toEqual([
      `They write in: ${languageName}`,
      'Word the user picked: "triste" — felt somewhat (3 of 5)',
      'Their reflection: "o Rafa não respondeu"',
    ])
  })

  it('Given no known language, should leave the language line out rather than guess', () => {
    const prompt = buildExtractionPrompt({ descriptor: 'calm', intensity: 1, reflection: 'quiet', writtenIn: null })

    expect(prompt).not.toContain('They write in')
  })
})

describe('[writtenInFrom]', () => {
  it.each([
    ['en', 'en'],
    ['es', 'es'],
    ['pt-br', 'pt-br'],
    [' PT-BR ', 'pt-br'],
    ['ca', null],
    ['fr', null],
    [null, null],
    [undefined, null],
  ] as const)('Given %s, should return %s', (language, expected) => {
    expect(writtenInFrom(language)).toBe(expected)
  })
})

describe('[buildExtractionSystemMessage] entry labels', () => {
  it('Given the flag off, should keep the v1 message byte for byte', () => {
    const digest = createHash('sha256').update(buildExtractionSystemMessage()).digest('hex')

    expect(digest).toBe('5e0740f8f39a2ad7a4de2acf2c5d4544956e03996b41227e35276aeb1211a79b')
    expect(buildExtractionSystemMessage(false)).toBe(buildExtractionSystemMessage())
  })

  it('Given the labels on, should return the v2 message with the three label keys', () => {
    const message = buildExtractionSystemMessage(true)

    expect(message).not.toBe(buildExtractionSystemMessage())
    expect(message).toContain('"themeWords":{},"people":[],"places":[]')
  })
})

describe('[buildExtractionPrompt] known names', () => {
  const base = { descriptor: 'restless', intensity: 3, reflection: 'Hablé con Marta', writtenIn: 'es' as const }

  it('Given v2 with names, should add the names line to the user message', () => {
    const prompt = buildExtractionPrompt({ ...base, entryLabels: { knownNames: ['Marta', 'mi hermana', 'la oficina'] } })

    expect(prompt.split('\n').at(-1)).toBe('Names they already use: Marta; mi hermana; la oficina')
  })

  it('Given v2 with no names, should add no line', () => {
    expect(buildExtractionPrompt({ ...base, entryLabels: { knownNames: [] } })).not.toContain('Names they already use')
  })

  it('Given v1, should add no line and match the unlabelled prompt', () => {
    expect(buildExtractionPrompt(base)).not.toContain('Names they already use')
  })
})
