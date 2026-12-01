import { describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import type { SupportedLocale } from '@tides/translations'
import { logRegisterViolations, scanRegisterViolations } from './scan-register-violations'
import { REGISTER_PHRASE_TABLE, REGISTER_RULES } from './register-phrase-table'

const scan = (locale: SupportedLocale, body: string) =>
  scanRegisterViolations({ locale, title: '', body })

const rulesIn = (locale: SupportedLocale, body: string): readonly string[] =>
  scan(locale, body).map((violation) => violation.rule)

type SweepSample = [SupportedLocale, string, keyof typeof REGISTER_RULES]

// Every line below is a real failure a device sweep found, or the exact shape
// the brief names when it refuses one (§11.7 checks 23–26).
const SWEEP_VIOLATIONS: readonly SweepSample[] = [
  ['en', 'The rain may have offered a moment of pause.', 'outsideWorldActs'],
  ['en', 'The evening invites you to slow down before sleep.', 'outsideWorldActs'],
  ['en', 'Some evenings carry more energy than the day was able to use.', 'energy'],
  ['en', 'You might be letting go of what no longer serves you.', 'releasePlatitude'],
  ['en', 'That resistance may still be sitting there.', 'nominalisedAct'],
  ['es', 'El día te invita a parar un momento.', 'outsideWorldActs'],
  ['es', 'La mañana te empuja hacia algo que aún no nombras.', 'outsideWorldActs'],
  ['es', 'Hay una energía distinta hoy.', 'energy'],
  ['es', 'Quizá sea momento de soltar lo que ya no te sirve.', 'releasePlatitude'],
  ['es', 'Esa resistencia venía de antes.', 'nominalisedAct'],
  ['pt-br', 'A chuva pode ter trazido uma pausa.', 'outsideWorldActs'],
  ['pt-br', 'Havia uma energia estranha na tarde.', 'energy'],
  ['pt-br', 'Talvez seja hora de deixar ir o que já não serve.', 'releasePlatitude'],
  ['pt-br', 'Essa resistência pode estar conectada ao desejo de parar.', 'nominalisedAct'],
]

// The 2026-08-21 re-sweep: nine check-23 failures the table read as clean, in
// the four shapes it had no grammar for.
const RESWEEP_VIOLATIONS: readonly SweepSample[] = [
  ['pt-br', 'O ar fresco dessa noite pode estar trazendo um alívio, mesmo que momentâneo.', 'outsideWorldActs'],
  ['en', 'The warmth of the afternoon sun may have wrapped around you as you worked.', 'outsideWorldActs'],
  ['es', 'La lluvia empezó a caer sobre la ventana, y quizás eso trajo una calma.', 'outsideWorldActs'],
  ['en', 'It carries a softness, like the air at 24°C, inviting you to be present with it.', 'outsideWorldActs'],
  ['es', 'La temperatura se siente agradable, con un aire que invita a seguir trabajando.', 'outsideWorldActs'],
  ['pt-br', 'Pode haver uma leveza no peito, enquanto a temperatura amena convida a um espaço para respirar.', 'outsideWorldActs'],
  ['pt-br', 'A água que cai lá fora pode estar ecoando algo que você sente dentro.', 'outsideWorldActs'],
  ['es', 'A veces, los días parecían invitar a una reflexión más profunda.', 'outsideWorldActs'],
]

// The 2026-08-21 noun loophole: an outside-world subject whose agent verb lands
// on a noun the reader is handed, rather than on the reader. Every line is a real
// model sentence — the first block from the corpus the finding was measured on,
// the second from corpora the pattern was not derived from.
const NOUN_LOOPHOLE_VIOLATIONS: readonly SweepSample[] = [
  ['es', 'La noche, con su calma, puede ofrecer un espacio para reflexionar sobre lo que has dicho.', 'outsideWorldActs'],
  ['es', 'La calma de la mañana en la costa y el baño solitario pueden haber ofrecido un respiro.', 'outsideWorldActs'],
  ['es', 'El aire de esta noche puede ofrecerte un espacio diferente para reflexionar.', 'outsideWorldActs'],
  ['pt-br', 'A noite, com seu calor leve, pode estar trazendo uma pausa necessária.', 'outsideWorldActs'],
  ['pt-br', 'A conversa com sua irmã à noite pode ter trazido um alívio.', 'outsideWorldActs'],
]

const NOUN_LOOPHOLE_UNSEEN: readonly SweepSample[] = [
  ['en', 'The warmth of the evening may have offered a quiet space as you finally shared with your sister.', 'outsideWorldActs'],
  ['en', 'That connection may have offered a moment of relief amidst the heaviness.', 'outsideWorldActs'],
  ['en', 'The steady rhythm of sanding and painting may have offered a kind of calm.', 'outsideWorldActs'],
  ['es', 'La música que elegiste podría haber traído un espacio de calma.', 'outsideWorldActs'],
  ['pt-br', 'O tempo que você passou concentrado na tarefa pode ter trazido um momento de pausa.', 'outsideWorldActs'],
  ['pt-br', 'A suavidade da conversa pode ter trazido um pouco de alívio.', 'outsideWorldActs'],
]

// The reader handing it to themselves is the reading check 23 allows.
const READER_AS_GIVER: ReadonlyArray<[SupportedLocale, string]> = [
  ['es', 'Puedes darte un respiro cuando lo necesites.'],
  ['es', 'Has dado un espacio a lo que sentías.'],
  ['es', 'Date un respiro.'],
  ['pt-br', 'Você pode ter trazido um alívio para si.'],
  ['en', 'You may have offered a moment of calm to yourself.'],
  ['en', 'You gave a small relief to the day.'],
]

// The other half of the contract: register the bases actively encourage, and
// the sanctioned side-by-side sentences the prompts themselves use as examples.
const LEGITIMATE_REGISTER: ReadonlyArray<[SupportedLocale, string]> = [
  ['en', 'The rain started at eight, and you were still at the window.'],
  ['en', 'The air is already warm, and you woke with somewhere to put the restlessness.'],
  ['en', 'It is still grey outside.'],
  ['en', 'Some part of you wanted to stop, and another part kept going.'],
  ['en', 'You may notice a tiredness you did not name, and a tightness in your chest.'],
  ['en', 'The rain held off until you were home.'],
  ['en', 'You put the call off again, and it is still sitting there.'],
  ['en', "You might notice what this hour is not asking of you."],
  ['es', 'Esa tensión sigue ahí, y no la nombraste.'],
  ['es', 'El día fue largo y no dijiste nada.'],
  ['es', 'Puede que notes un cansancio que no nombraste.'],
  ['pt-br', 'Essa tensão ainda está aí, e você não a nomeou.'],
  ['pt-br', 'O dia começou cedo e você ainda estava acordado.'],
  ['pt-br', 'Você adiou a ligação de novo.'],
  ['pt-br', 'Às vezes, você pode ter sentido um peso mais intenso no final da semana.'],
]

// Check 23 refuses the *outside* world acting. The reader's own state doing the
// same thing is a different sentence, and the re-sweep's widened patterns are
// only worth having if they still leave it alone.
const INNER_STATE_SUBJECTS: ReadonlyArray<[SupportedLocale, string]> = [
  ['en', 'You might find yourself wondering what this heaviness is asking you to feel.'],
  ['en', 'Today, that heaviness lingers, inviting you to feel what is present.'],
  ['en', 'A part of you was asking you to stop.'],
]

describe('[scanRegisterViolations] real sweep failures', () => {
  it.each(SWEEP_VIOLATIONS)('Given %s "%s", should report %s', (locale, body, rule) => {
    expect(rulesIn(locale, body)).toContain(rule)
  })

  it.each(SWEEP_VIOLATIONS)(
    'Given %s "%s", should carry the matched phrase and the brief check number',
    (locale, body, rule) => {
      const violation = scan(locale, body).find((candidate) => candidate.rule === rule)

      expect(violation?.check).toBe(REGISTER_RULES[rule])
      expect(violation?.field).toBe('body')
      expect(violation?.phrase.length).toBeGreaterThan(0)
      expect(body.toLowerCase()).toContain(violation?.phrase.toLowerCase())
    },
  )
})

describe('[scanRegisterViolations] the 2026-08-21 re-sweep misses', () => {
  it.each(RESWEEP_VIOLATIONS)('Given %s "%s", should report %s', (locale, body, rule) => {
    expect(rulesIn(locale, body)).toContain(rule)
  })
})

describe('[scanRegisterViolations] the 2026-08-21 noun loophole', () => {
  it.each(NOUN_LOOPHOLE_VIOLATIONS)(
    'Given the derived %s sample "%s", should report %s',
    (locale, body, rule) => {
      expect(rulesIn(locale, body)).toContain(rule)
    },
  )

  it.each(NOUN_LOOPHOLE_UNSEEN)(
    'Given the unseen %s sample "%s", should report %s',
    (locale, body, rule) => {
      expect(rulesIn(locale, body)).toContain(rule)
    },
  )

  it.each(READER_AS_GIVER)(
    'Given %s "%s", should not read the reader giving to themselves as the outside world',
    (locale, body) => {
      expect(rulesIn(locale, body)).not.toContain('outsideWorldActs')
    },
  )

  it.each<[SupportedLocale, string]>([
    ['es', 'Esa conversación puede ofrecer el espacio para reflexionar.'],
    ['pt-br', 'Essa conversa pode ter trazido o alívio que faltava.'],
  ])(
    'Given %s "%s", should leave a definite noun phrase alone — a topic is not a gift',
    (locale, body) => {
      expect(rulesIn(locale, body)).not.toContain('outsideWorldActs')
    },
  )

  it.each<[SupportedLocale, string]>([
    ['es', 'Algo que has dicho puede traer un alivio.'],
    ['pt-br', 'A água vazia onde você nadou pode ter trazido um momento de calma.'],
  ])(
    'Given %s "%s", should still fire when the reader sits inside a clause modifying the subject',
    (locale, body) => {
      expect(rulesIn(locale, body)).toContain('outsideWorldActs')
    },
  )
})

describe('[scanRegisterViolations] legitimate register passes untouched', () => {
  it.each(INNER_STATE_SUBJECTS)(
    'Given %s "%s", should not read the reader\'s own state as the outside world',
    (locale, body) => {
      expect(rulesIn(locale, body)).not.toContain('outsideWorldActs')
    },
  )

  it.each(LEGITIMATE_REGISTER)('Given %s "%s", should report nothing', (locale, body) => {
    expect(scan(locale, body)).toEqual([])
  })

  it.each(['a tiredness', 'a tightness', 'a heaviness with nowhere to go'])(
    'Given the quality noun "%s" the base encourages, should report nothing',
    (quality) => {
      expect(scan('en', `You may notice ${quality} you did not name.`)).toEqual([])
    },
  )

  it.each<[SupportedLocale, string]>([
    ['es', 'esa tensión'],
    ['pt-br', 'essa tensão'],
  ])(
    'Given %s "%s", should not mistake a felt quality for a nominalised act',
    (locale, phrase) => {
      expect(rulesIn(locale, `Puede que ${phrase} siga ahí.`)).not.toContain('nominalisedAct')
    },
  )
})

describe('[scanRegisterViolations] shape', () => {
  it('Given clean output, should return an empty array', () => {
    expect(scanRegisterViolations({ locale: 'en', title: 'a quiet turn', body: 'You stopped early.' })).toEqual([])
  })

  it('Given a violation in the title, should report field: title', () => {
    const violations = scanRegisterViolations({
      locale: 'en',
      title: 'the evening invites you',
      body: 'You stopped early.',
    })

    expect(violations).toHaveLength(1)
    expect(violations[0]?.field).toBe('title')
  })

  it('Given two different rules in one body, should report one violation each', () => {
    const violations = scan(
      'es',
      'El día te invita a soltar lo que ya no te sirve, con otra energía.',
    )

    expect(violations.map((violation) => violation.rule).sort()).toEqual([
      'energy',
      'outsideWorldActs',
      'releasePlatitude',
    ])
  })

  it('Given the same rule matching twice in one field, should report it once', () => {
    const violations = scan('en', 'The evening invites you, and the morning invites you too.')

    expect(violations).toHaveLength(1)
  })

  it.each(['en', 'es',  'pt-br'] as const)(
    'Given %s, the table should cover all four deterministic checks',
    (locale) => {
      expect(REGISTER_PHRASE_TABLE[locale].map((entry) => entry.check).sort()).toEqual([
        23, 24, 25, 26,
      ])
    },
  )
})

const fakeLog = () =>
  ({ warn: vi.fn(), info: vi.fn(), error: vi.fn() }) as unknown as FastifyBaseLogger

describe('[logRegisterViolations]', () => {
  const VIOLATING = {
    locale: 'pt-br' as const,
    title: 'uma virada na manhã',
    body: 'A chuva pode ter trazido uma pausa.',
    surface: 'daily' as const,
    moodEntryId: 'entry-1',
  }

  it('Given a violation, should emit one structured warn naming check, rule, locale and field, never the phrase', () => {
    const log = fakeLog()

    logRegisterViolations({ ...VIOLATING, log })

    expect(log.warn).toHaveBeenCalledTimes(1)
    expect(log.warn).toHaveBeenCalledWith(
      {
        event: 'ai.register.violation',
        surface: 'daily',
        locale: 'pt-br',
        moodEntryId: 'entry-1',
        check: 23,
        rule: 'outsideWorldActs',
        field: 'body',
      },
      'Insight register violation; the insight ships unchanged',
    )
  })

  it('Given clean output, should emit nothing', () => {
    const log = fakeLog()

    logRegisterViolations({
      locale: 'en',
      title: 'a quiet turn',
      body: 'You stopped early, and the light was already low.',
      surface: 'mindset',
      moodEntryId: 'entry-1',
      log,
    })

    expect(log.warn).not.toHaveBeenCalled()
  })

  it('Given no logger, should still return the violations without throwing', () => {
    expect(logRegisterViolations(VIOLATING)).toHaveLength(1)
  })
})
