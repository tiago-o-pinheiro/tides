import { describe, expect, it } from 'vitest'
import { answerShapeRetryHint } from './reply-answer-retry-hint'
import type { ReplyAnswerEvidence } from './reply-answer-evidence'

const EVIDENCE: ReplyAnswerEvidence = { statedByPerson: 'Me cambiaron la entrevista.', supplied: '' }

describe('[answerShapeRetryHint]', () => {
  it('Given text that is not JSON, should name the shape', () => {
    expect(answerShapeRetryHint('hola', 'es', EVIDENCE)).toContain('JSON object')
  })

  it('Given an answer with advice, should name the register', () => {
    const raw = JSON.stringify({ kind: 'answer', text: 'Deberías hablar de la entrevista con alguien.' })
    expect(answerShapeRetryHint(raw, 'es', EVIDENCE)).toContain('broke the register')
  })

  it('Given a gendered answer, should name the gender rule and carry no journal text', () => {
    const raw = JSON.stringify({ kind: 'answer', text: 'Te sientes ansiosa por la entrevista.' })
    const hint = answerShapeRetryHint(raw, 'es', EVIDENCE)
    expect(hint).toContain('assigned the reader a gender')
    expect(hint).not.toContain('entrevista')
  })
})
