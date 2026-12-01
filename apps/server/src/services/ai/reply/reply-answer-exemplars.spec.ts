import { describe, expect, it } from 'vitest'
import { type SupportedLocale } from '@tides/translations'
import { renderObservation } from '../../../modules/awareness/render-impression'
import { REPLY_ANSWER_EXEMPLARS } from './reply-answer-exemplars'
import { parseReplyAnswerJson } from './parse-reply-answer-json'
import { replyAnswerEvidenceOf } from './reply-answer-evidence'

const LOCALES: readonly SupportedLocale[] = ['es', 'pt-br', 'en']

describe('[reply answer exemplars]', () => {
  it.each(LOCALES)('Given %s, should carry two answers and one close', (locale) => {
    const kinds = REPLY_ANSWER_EXEMPLARS[locale].map((exemplar) => exemplar.output.kind)
    expect(kinds).toEqual(['answer', 'answer', 'close'])
  })

  it.each(LOCALES)('Given %s, every answer should pass the same guards the model output must pass', (locale) => {
    for (const exemplar of REPLY_ANSWER_EXEMPLARS[locale]) {
      const evidence = replyAnswerEvidenceOf({
        locale,
        entry: exemplar.entry,
        reading: exemplar.reading,
        turnOne: exemplar.turnOne,
        turnTwo: exemplar.turnTwo,
        labels: exemplar.labels ?? [],
        earlier: exemplar.earlier ?? [],
        observations: (exemplar.observations ?? []).map(({ statement, evidence }) => ({ sentence: statement, evidence })),
      })
      const parsed = parseReplyAnswerJson(JSON.stringify(exemplar.output), locale, evidence)
      expect(parsed).toEqual(exemplar.output.kind === 'answer' ? exemplar.output : { kind: 'close' })
    }
  })

  it.each(LOCALES)('Given %s, every observation should read exactly as the app renders an observation', (locale) => {
    const rendered = {
      es: renderObservation(
        { key: 'k', sentence: { template: 'theme-shift.less', theme: 'self-expression' }, evidence: { count: 4, since: '2026-08-20' }, state: 'unverified', group: 'shifting' },
        'es',
        '2026-10-28',
      ),
      'pt-br': renderObservation(
        { key: 'k', sentence: { template: 'theme-mood.heavier', theme: 'care-of-others' }, evidence: { count: 5, since: '2026-08-20' }, state: 'unverified', group: 'holding' },
        'pt-br',
        '2026-10-28',
      ),
      en: renderObservation(
        { key: 'k', sentence: { template: 'theme-mood.heavier', theme: 'autonomy' }, evidence: { count: 6, since: '2026-08-20' }, state: 'unverified', group: 'holding' },
        'en',
        '2026-10-28',
      ),
    }[locale]
    const shown = REPLY_ANSWER_EXEMPLARS[locale].flatMap((exemplar) => exemplar.observations ?? [])
    expect(shown).toEqual([{ statement: rendered.sentence, evidence: rendered.evidence }])
  })
})
