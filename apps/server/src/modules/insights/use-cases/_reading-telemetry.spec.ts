import type { Models } from '@tides/models'
import type { FastifyBaseLogger } from 'fastify'
import { describe, expect, it, vi } from 'vitest'
import { borrowsUnechoedPassage, logReadingTelemetry, repeatedReadingStarts } from './_reading-telemetry'

const READING: Models.InsightReading = {
  version: 1,
  paragraphs: ['Hoy la reunión de los martes ha vuelto a acabar contigo tomando las actas.'],
  echo: null,
  question: '¿Qué pasaría si las tomara otra persona?',
  care: false,
}

const OFFERED = ['Otra vez me ha tocado tomar las actas de la reunión.']

const logMock = () => {
  const log = { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() }
  return { log, asLogger: log as unknown as FastifyBaseLogger }
}

describe('[borrowsUnechoedPassage]', () => {
  it('Given prose that reuses four words of an offered sentence with no echo, should flag it', () => {
    expect(
      borrowsUnechoedPassage(
        { ...READING, paragraphs: ['Otra vez te ha tocado tomar las actas de la reunión, como hace dos semanas.'] },
        OFFERED,
      ),
    ).toBe(true)
  })

  it('Given prose that only shares a few words, should not flag it', () => {
    expect(borrowsUnechoedPassage(READING, OFFERED)).toBe(false)
  })

  it('Given an echo carried the passage, should not flag it', () => {
    const echo = { text: OFFERED[0]!, moodEntryId: 'a', localDayKey: '2026-10-06', lead: 'Hace dos semanas.', after: 1 }
    expect(borrowsUnechoedPassage({ paragraphs: [OFFERED[0]!], echo }, OFFERED)).toBe(false)
  })
})

describe('[repeatedReadingStarts]', () => {
  it('Given the same three opening words as two of the last readings, should name the opening', () => {
    const recent = [
      { title: 'a', began: 'Hoy la reunión de nuevo', asked: null },
      { title: 'b', began: 'Hoy la reunión otra vez', asked: null },
      { title: 'c', began: 'Una comida larga', asked: null },
    ]
    expect(repeatedReadingStarts(READING, recent)).toEqual(['opening'])
  })

  it('Given the same question start as two recent questions, should name the question', () => {
    const recent = [
      { title: 'a', began: 'Uno', asked: '¿Qué pasaría si dijeras que no?' },
      { title: 'b', began: 'Dos', asked: '¿Qué pasaría si lo dejaras?' },
    ]
    expect(repeatedReadingStarts(READING, recent)).toEqual(['question'])
  })

  it('Given a single earlier match, should name nothing', () => {
    expect(repeatedReadingStarts(READING, [{ title: 'a', began: 'Hoy la reunión de nuevo' }])).toEqual([])
  })
})

describe('[logReadingTelemetry]', () => {
  it('Given care and repaired notes, should log the repair with the entry id, never the care marker, and no words of the reading', () => {
    const { log, asLogger } = logMock()

    logReadingTelemetry({
      moodEntryId: 'entry-1',
      locale: 'es',
      title: 'Las actas',
      reading: { ...READING, care: true, question: null },
      notes: ['question-marks'],
      offeredSentences: OFFERED,
      recent: [],
      log: asLogger,
    })

    expect(JSON.stringify(log.info.mock.calls)).not.toContain('ai.reading.care')
    expect(log.warn).toHaveBeenCalledWith(
      { event: 'ai.reading.repaired', moodEntryId: 'entry-1', note: 'question-marks' },
      expect.any(String),
    )
    const logged = JSON.stringify([log.info.mock.calls, log.warn.mock.calls])
    expect(logged).not.toContain('actas')
  })

  it('Given a repeated opening, should log the field and never the words', () => {
    const { log, asLogger } = logMock()

    logReadingTelemetry({
      moodEntryId: 'entry-1',
      locale: 'es',
      title: 'Las actas',
      reading: READING,
      notes: [],
      offeredSentences: [],
      recent: [
        { title: 'a', began: 'Hoy la reunión de nuevo' },
        { title: 'b', began: 'Hoy la reunión otra vez' },
      ],
      log: asLogger,
    })

    expect(log.info).toHaveBeenCalledWith(
      { event: 'ai.reading.repetition', moodEntryId: 'entry-1', field: 'opening' },
      expect.any(String),
    )
    expect(JSON.stringify(log.info.mock.calls)).not.toContain('reunión')
  })
})
