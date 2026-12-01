/**
 * The `CANNED_HOROSCOPE_*` fixtures mirror the server's own last-resort weekly
 * prose (`apps/server/src/services/ai/canned-horoscope-fallback.ts`), which is
 * the only weekly body written by hand in all three locales; the AI body is
 * shaped by the same prompt and cannot be sampled from a mobile spec.
 */
import { describe, expect, it } from 'vitest'
import { dictionaries, SUPPORTED_LOCALES, type TranslationKey } from '@tides/translations'
import { firstSentence } from './first-sentence'

const CANNED_HOROSCOPE_BODY = {
  en: 'This week arrives without any single thing to brace for. The sky moves slowly overhead, the way it always has, and you get to meet it at your own pace. What feels like enough this week?',
  es: 'Esta semana llega sin nada concreto para lo que prepararse. El cielo se mueve despacio, como siempre, y puedes recibirla a tu propio ritmo. ¿Qué te basta esta semana?',
  'pt-br':
    'Esta semana chega sem nada específico para se preparar. O céu se move devagar, como sempre, e você pode recebê-la no seu próprio ritmo. O que já é suficiente para você nesta semana?',
} as const

const CANNED_HOROSCOPE_LEAD = {
  en: 'This week arrives without any single thing to brace for.',
  es: 'Esta semana llega sin nada concreto para lo que prepararse.',
  'pt-br': 'Esta semana chega sem nada específico para se preparar.',
} as const

const LOCALES = ['en', 'es',  'pt-br'] as const

describe('[firstSentence] the four locales', () => {
  for (const locale of LOCALES) {
    it(`Given the shipped ${locale} weekly prose, should return its opening sentence alone`, () => {
      expect(firstSentence(CANNED_HOROSCOPE_BODY[locale])).toBe(CANNED_HOROSCOPE_LEAD[locale])
    })
  }

  it('Given any of the four, should return a strict prefix of the body that keeps its terminator', () => {
    for (const locale of LOCALES) {
      const body = CANNED_HOROSCOPE_BODY[locale]
      const lead = firstSentence(body)
      expect(body.startsWith(lead)).toBe(true)
      expect(lead.length).toBeLessThan(body.length)
      expect(lead.endsWith('.')).toBe(true)
    }
  })
})

describe('[firstSentence] what does not end a sentence', () => {
  it('Given the comp s own lead, should read through the colon rather than stop at it', () => {
    const body =
      'La ancla de la semana es la Luna Nueva en Virgo: puede iluminar lo que estás construyendo en el exterior. Después, el cielo se aparta.'

    expect(firstSentence(body)).toBe(
      'La ancla de la semana es la Luna Nueva en Virgo: puede iluminar lo que estás construyendo en el exterior.',
    )
  })

  it('Given a semicolon or a comma, should read through both', () => {
    const body = 'La luz baja; el aire se queda, y el cuerpo lo nota. Nada más pide nada.'
    expect(firstSentence(body)).toBe('La luz baja; el aire se queda, y el cuerpo lo nota.')
  })

  it('Given an em dash, should read through it', () => {
    const body =
      'No era un examen — era un tramo de días, y lo has caminado. Mirar atrás no es juzgarlo.'
    expect(firstSentence(body)).toBe('No era un examen — era un tramo de días, y lo has caminado.')
  })

  it('Given a decimal, should not break inside the number', () => {
    const body = 'La luna llega al 63.4 % esta semana. Luego mengua.'
    expect(firstSentence(body)).toBe('La luna llega al 63.4 % esta semana.')
  })

  it('Given a Spanish abbreviation followed by a capital, should not break at its period', () => {
    const body = 'Lo dijo el Sr. García antes de que el cielo cambiara. Nada más.'
    expect(firstSentence(body)).toBe('Lo dijo el Sr. García antes de que el cielo cambiara.')
  })

  it('Given the two-token p. ej. abbreviation, should break at neither period', () => {
    const body = 'Algunos tramos piden menos, p. ej. Los días de lluvia sostenida. Otros piden más.'
    expect(firstSentence(body)).toBe(
      'Algunos tramos piden menos, p. ej. Los días de lluvia sostenida.',
    )
  })

  it('Given a mid-sentence etc. in each locale, should read past it', () => {
    expect(firstSentence('La luz, el aire, la lluvia, etc. Todo eso te rodeó. Y ya pasó.')).toBe(
      'La luz, el aire, la lluvia, etc. Todo eso te rodeó.',
    )
    expect(firstSentence('A luz, o ar, a chuva, etc. Tudo isso te cercou. E já passou.')).toBe(
      'A luz, o ar, a chuva, etc. Tudo isso te cercou.',
    )
  })

  it('Given a lowercase continuation after an ellipsis, should read past it', () => {
    const body = 'La semana se abre… y se cierra sin pedir nada. Solo eso.'
    expect(firstSentence(body)).toBe('La semana se abre… y se cierra sin pedir nada.')
  })

  it('Given no whitespace after a period, should not break there', () => {
    const body = 'El cielo se mueve.El cuerpo lo nota más tarde.'
    expect(firstSentence(body)).toBe(body)
  })
})

describe('[firstSentence] what does end a sentence', () => {
  it('Given a Spanish question, should keep its opening and closing marks', () => {
    const body = '¿Qué te basta esta semana? El cielo no lo decide.'
    expect(firstSentence(body)).toBe('¿Qué te basta esta semana?')
  })


  it('Given a quotation closed with guillemets, should carry the closing mark into the lead', () => {
    const body = 'Escribiste «la lluvia otra vez». Y el cielo lo repitió.'
    expect(firstSentence(body)).toBe('Escribiste «la lluvia otra vez».')
  })

  it('Given a question inside guillemets, should carry both marks into the lead', () => {
    const body = 'Te preguntaste: «¿otra vez?» El cielo no contestó.'
    expect(firstSentence(body)).toBe('Te preguntaste: «¿otra vez?»')
  })


  it('Given an exclamation, should treat it as a terminator and keep its opening mark', () => {
    const body = '¡Qué semana! Y todavía queda una.'
    expect(firstSentence(body)).toBe('¡Qué semana!')
  })

  it('Given an ellipsis before a capital, should treat it as a terminator', () => {
    const body = 'La semana se abre… Y se cierra sin pedir nada.'
    expect(firstSentence(body)).toBe('La semana se abre…')
  })

  it('Given a three-dot ellipsis before a capital, should keep all three dots', () => {
    const body = 'La semana se abre... Y se cierra sin pedir nada.'
    expect(firstSentence(body)).toBe('La semana se abre...')
  })

  it('Given a next sentence that opens on a numeral, should still break', () => {
    const body = 'La luna nueva llega esta semana. 7 días después, la llena.'
    expect(firstSentence(body)).toBe('La luna nueva llega esta semana.')
  })
})

describe('[firstSentence] the degenerate bodies', () => {
  it('Given a body with no terminator at all, should return the whole of it rather than nothing', () => {
    const body = 'Una semana sostenida con suavidad, sin punto final'
    expect(firstSentence(body)).toBe(body)
  })

  it('Given a body that is one sentence, should return it whole with its terminator', () => {
    const body = 'La semana tal como fue.'
    expect(firstSentence(body)).toBe(body)
  })

  it('Given surrounding whitespace, should trim it', () => {
    expect(firstSentence('   La semana tal como fue. Y nada más.  ')).toBe(
      'La semana tal como fue.',
    )
  })

  it('Given an empty or whitespace-only body, should return an empty string', () => {
    expect(firstSentence('')).toBe('')
    expect(firstSentence('   \n  ')).toBe('')
  })

  it('Given a terminator followed only by whitespace, should return the whole trimmed body', () => {
    expect(firstSentence('La semana tal como fue.   ')).toBe('La semana tal como fue.')
  })
})

const WEEKLY_BODY_KEYS: readonly TranslationKey[] = [
  'fallback.weekly.body.0',
  'fallback.weekly.body.1',
  'fallback.weekly.body.2',
]

const TERMINATED = /[.!?…][»”’")\]›]?$/u

describe('[firstSentence] every shipped weekly body, in every locale', () => {
  const shipped = SUPPORTED_LOCALES.flatMap((locale) =>
    WEEKLY_BODY_KEYS.map((key) => ({ locale, key, body: dictionaries[locale][key] })),
  )

  it('should have enumerated all twelve', () => {
    expect(shipped).toHaveLength(WEEKLY_BODY_KEYS.length * SUPPORTED_LOCALES.length)
  })

  for (const { locale, key, body } of shipped) {
    it(`Given ${locale} ${key}, should cut one whole terminated sentence off the front`, () => {
      const lead = firstSentence(body)

      expect(body.trim().startsWith(lead)).toBe(true)
      expect(lead.length).toBeLessThan(body.trim().length)
      expect(lead).toMatch(TERMINATED)
      expect(firstSentence(lead)).toBe(lead)
    })
  }
})
