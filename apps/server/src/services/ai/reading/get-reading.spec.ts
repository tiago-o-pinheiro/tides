import { describe, expect, it } from 'vitest'
import type { DailyReadingPromptInput } from './build-reading-prompt'
import { earlierWordsIn } from './get-reading'

const PROMPT: DailyReadingPromptInput = {
  locale: 'es',
  descriptor: 'bien',
  intensity: 3,
  reflection: 'Lo he pedido al principio de la reunión.',
  weather: null,
  moonPhase: null,
  earlier: [{ letter: 'A', when: 'ayer', sentences: ['Mañana quiero pedirlo.', 'Llevo meses haciéndolo yo.'] }],
  recentReadings: [{ title: 'Un título de otro día', began: 'Otra apertura' }],
  returningTo: { label: 'las actas', keptWhen: 'ayer' },
}

describe('[earlierWordsIn]', () => {
  it('Given a prompt, should hold the offered sentences and what they returned to, never past readings', () => {
    expect(earlierWordsIn(PROMPT)).toEqual([
      'Mañana quiero pedirlo.',
      'Llevo meses haciéndolo yo.',
      'las actas',
    ])
  })
})
