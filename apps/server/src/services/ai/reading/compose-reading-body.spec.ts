import type { Models } from '@tides/models'
import { describe, expect, it } from 'vitest'
import {
  composeReadingBody,
  leadRepeatsQuote,
  readStoredReading,
  withEchoLeadGuarded,
  withoutEcho,
} from './compose-reading-body'

const ECHO: Models.InsightReadingEcho = {
  text: 'No sé si llamarla o esperar a que se le pase.',
  moodEntryId: 'entry-a',
  localDayKey: '2026-10-06',
  lead: 'Hace dos semanas, Laura no te hablaba desde la comida.',
  after: 1,
}

const READING: Models.InsightReading = {
  version: 1,
  paragraphs: [
    'Laura te ha llamado esta tarde.',
    'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
  ],
  echo: ECHO,
  question: '¿Qué te gustaría decir tú primero?',
  care: false,
}

describe('[composeReadingBody]', () => {
  it('Given an echo after the first paragraph, should place lead, quote, the rest and the question in that order', () => {
    expect(composeReadingBody(READING, 'es')).toBe(
      [
        'Laura te ha llamado esta tarde.',
        'Hace dos semanas, Laura no te hablaba desde la comida. «No sé si llamarla o esperar a que se le pase.»',
        'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
        '¿Qué te gustaría decir tú primero?',
      ].join('\n\n'),
    )
  })

  it('Given no echo, should join the paragraphs and the question with blank lines', () => {
    expect(composeReadingBody({ ...READING, echo: null }, 'es')).toBe(
      [...READING.paragraphs, '¿Qué te gustaría decir tú primero?'].join('\n\n'),
    )
  })

  it('Given no question, should end on the last paragraph', () => {
    expect(composeReadingBody({ ...READING, echo: null, question: null }, 'es')).toBe(READING.paragraphs.join('\n\n'))
  })

  it.each([
    ['es', '«', '»'],
    ['pt-br', '“', '”'],
    ['en', '“', '”'],
  ] as const)('Given %s, should keep the lead and its quote in one paragraph with its own marks', (locale, open, close) => {
    expect(composeReadingBody(READING, locale).split('\n\n')[1]).toBe(`${ECHO.lead} ${open}${ECHO.text}${close}`)
  })

  it('Given a lead ending in a colon, should never leave it as the end of a paragraph', () => {
    const colonLead = { ...READING, echo: { ...ECHO, lead: 'Hace tres semanas:' } }
    composeReadingBody(colonLead, 'es')
      .split('\n\n')
      .forEach((paragraph) => expect(paragraph.endsWith(':')).toBe(false))
  })

  it('Given an echo after the last paragraph, should end the paragraphs on the lead and the quote before the question', () => {
    const body = composeReadingBody({ ...READING, echo: { ...ECHO, after: 2 } }, 'en')
    expect(body.split('\n\n')).toEqual([
      'Laura te ha llamado esta tarde.',
      'Hoy ya os habláis, y el domingo sigue sin nombrarse.',
      'Hace dos semanas, Laura no te hablaba desde la comida. “No sé si llamarla o esperar a que se le pase.”',
      '¿Qué te gustaría decir tú primero?',
    ])
  })

  it('Given the composed body, should carry no date: the lead already says when', () => {
    expect(composeReadingBody(READING, 'es')).not.toContain('2026-10-06')
  })

  it('Given withoutEcho, should drop the quote and the lead from the recomposed body', () => {
    const body = composeReadingBody(withoutEcho(READING), 'es')
    expect(body).not.toContain(ECHO.text)
    expect(body).not.toContain(ECHO.lead)
  })
})

describe('[withEchoLeadGuarded]', () => {
  const WARDROBE: Models.InsightReading = {
    ...READING,
    paragraphs: ['You took the coat to the charity shop this morning.'],
    echo: {
      text: 'Neither of us has been able to open the wardrobe yet.',
      moodEntryId: 'entry-a',
      localDayKey: '2026-09-04',
      lead: 'About a month ago neither of you had been able to open the wardrobe yet.',
      after: 1,
    },
    question: null,
  }

  it('Given a lead that shares a four-word run with the quote, should replace it with the when-words alone', () => {
    const guarded = withEchoLeadGuarded(WARDROBE, 'about a month ago')
    expect(guarded.echo?.lead).toBe('About a month ago:')
    expect(composeReadingBody(guarded, 'en').split('\n\n')).toEqual([
      'You took the coat to the charity shop this morning.',
      'About a month ago: “Neither of us has been able to open the wardrobe yet.”',
    ])
  })

  it('Given a run that differs from the quote only by case, accents or punctuation, should still count it', () => {
    expect(leadRepeatsQuote('Hace dos semanas: no se, si LLAMARLA.', ECHO.text)).toBe(true)
    expect(withEchoLeadGuarded({ ...READING, echo: { ...ECHO, lead: 'Há duas semanas: no se, si LLAMARLA.' } }, 'há duas semanas').echo?.lead).toBe(
      'Há duas semanas:',
    )
  })

  it('Given a lead that shares at most three words in a row with the quote, should keep it', () => {
    const lead = 'About a month ago you could not open the wardrobe, not then.'
    expect(leadRepeatsQuote(lead, WARDROBE.echo!.text)).toBe(false)
    expect(withEchoLeadGuarded({ ...WARDROBE, echo: { ...WARDROBE.echo!, lead } }, 'about a month ago')).toEqual({
      ...WARDROBE,
      echo: { ...WARDROBE.echo!, lead },
    })
  })

  it('Given a quote shorter than four words that the lead holds whole, should replace the lead', () => {
    expect(leadRepeatsQuote('Hace un mes escribiste sobre un cansancio del bueno.', 'Cansancio del bueno.')).toBe(true)
    expect(leadRepeatsQuote('Hace un mes también hubo un día largo.', 'Cansancio del bueno.')).toBe(false)
  })

  it('Given a lead that says when and what is the same in its own words, should keep it', () => {
    expect(withEchoLeadGuarded(READING, 'hace dos semanas')).toBe(READING)
  })

  it('Given no echo, should leave the reading as it is', () => {
    const plain = { ...READING, echo: null }
    expect(withEchoLeadGuarded(plain, 'ayer')).toBe(plain)
  })
})

describe('[readStoredReading]', () => {
  it('Given a stored reading, should read it back whole', () => {
    expect(readStoredReading(JSON.parse(JSON.stringify(READING)))).toEqual(READING)
  })

  it.each([
    ['null', null],
    ['an array', []],
    ['no version', { ...READING, version: undefined }],
    ['no paragraphs', { ...READING, paragraphs: [] }],
    ['a broken echo', { ...READING, echo: { text: 'x' } }],
    ['a numeric question', { ...READING, question: 3 }],
    ['no care', { ...READING, care: undefined }],
  ])('Given %s, should read nothing', (_label, raw) => {
    expect(readStoredReading(raw)).toBeNull()
  })

  it('Given extra keys in storage, should keep only the wire fields', () => {
    const stored = { ...READING, strands: ['x'], echo: { ...ECHO, same: 'y' } }
    expect(readStoredReading(stored)).toEqual(READING)
  })
})
