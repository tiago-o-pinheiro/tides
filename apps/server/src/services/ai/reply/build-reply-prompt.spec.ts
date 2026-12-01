import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { buildReplyPrompt, buildReplySystemMessage } from './build-reply-prompt'
import { parseReplyJson } from './parse-reply-json'
import { REPLY_EXEMPLARS } from './reply-prompt-text'

const fingerprint = (text: string): string => createHash('sha256').update(text).digest('hex').slice(0, 16)

describe('[buildReplyPrompt]', () => {
  it('Given a Spanish reply, should carry the language, only the Spanish examples and each value as JSON', () => {
    const prompt = buildReplyPrompt({
      entryLanguage: 'es',
      entry: 'Hoy "bien".',
      reading: { paragraphs: ['Uno.', 'Dos.'], question: '¿Qué tal?' },
      replyNow: 'Con Marta',
    })
    const lines = prompt.split('\n')
    expect(lines[0]).toBe('Entry language: es')
    expect(lines.filter((line) => line.startsWith('Example entry: '))).toHaveLength(2)
    expect(lines.filter((line) => line.startsWith('Example reply: '))).toHaveLength(2)
    expect(lines).toContain('Entry: "Hoy \\"bien\\"."')
    expect(lines).toContain('Reading: {"paragraphs":["Uno.","Dos."],"question":"¿Qué tal?"}')
    expect(lines.at(-1)).toBe('Reply now: "Con Marta"')
    expect(prompt).toContain('Example entry: "Llevo semanas con ganas de apuntarme a natación, pero los horarios de la piscina no me cuadran con el trabajo."')
    expect(prompt).toContain('"Quizá los martes a las siete sean el horario de la piscina al que sí llegas."')
  })

  it.each([
    ['es', 'Iván', ['Murilo', 'Ines']],
    ['pt-br', 'Murilo', ['Iván', 'Ines']],
    ['en', 'Ines', ['Iván', 'Murilo']],
  ] as const)('Given %s, should carry only its own examples', (entryLanguage, own, others) => {
    const prompt = buildReplyPrompt({
      entryLanguage,
      entry: 'x',
      reading: { paragraphs: [], question: null },
      replyNow: 'c',
    })
    expect(prompt).toContain(own)
    others.forEach((other) => expect(prompt).not.toContain(other))
  })

  it.each(['es', 'pt-br', 'en'] as const)('Given %s exemplars, should pass the reply guards and stay within 30 words', (locale) => {
    for (const exemplar of REPLY_EXEMPLARS[locale]) {
      expect(parseReplyJson(JSON.stringify({ text: exemplar.text }), {
        locale,
        entry: exemplar.entry,
        replyNow: exemplar.replyNow,
      })).toBe(exemplar.text)
      expect(exemplar.text.split(/\s+/u).length).toBeLessThanOrEqual(30)
    }
  })

  it('Given the prompt, should carry no turn-2 input and no closing line', () => {
    const prompt = buildReplyPrompt({
      entryLanguage: 'es',
      entry: 'x',
      reading: { paragraphs: [], question: null },
      replyNow: 'c',
    })
    expect(prompt).not.toMatch(/Turn index|Turn 2|Previous turn|Queda escrito/)
    expect(buildReplySystemMessage()).not.toMatch(/TURN 2|Turn 2|Turn index|board line/)
  })

  it('Given the system message, should keep a stated requirement a requirement and not a wish', () => {
    const message = buildReplySystemMessage()
    expect(message).toContain('A requirement they put as "tendría que"')
    expect(message).toContain('is a requirement, not a wish, need or hope')
    expect(message).toContain('Say it back with the same modal verb')
  })

  it('Given the system message, should ask for the one-key JSON and no question', () => {
    expect(buildReplySystemMessage()).toContain('exactly one key:\n{"text":"..."}')
    expect(buildReplySystemMessage()).toContain('No question of any kind, including a rhetorical question')
    expect(fingerprint(buildReplySystemMessage())).toMatchInlineSnapshot(`"56ba2a3a5cac8a21"`)
  })

  it('Given the system message, should connect one reply detail to one entry detail and keep hedges and time needs', () => {
    const system = buildReplySystemMessage()
    expect(system).toContain('Connect one concrete detail of their reply to one specific detail of that day\'s entry.')
    expect(system).toContain('Never turn a possibility into a plan, a wish into a decision, a fear into an outcome or a plan into something already done.')
    expect(system).toContain('Words they would have liked to say remain hypothetical speech')
    expect(system).toContain('Reading establishes what they were responding to; it establishes no fact about them.')
    expect(system).not.toMatch(/poetic touch|ya asoma|empieza a tener forma|sigue sin aparecer/)
  })
})
