import { describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { logBorrowedProse, scanBorrowedProse } from './scan-borrowed-prose'

const JOB_THREAD: Record<string, string[]> = {
  en: ['losing my job', 'flat'],
  es: ['que me han echado del trabajo', 'tristeza'],
  'pt-br': ['a demissão repentina', 'tristeza'],
}

const ECHOING_BODY: Record<string, string> = {
  en: 'Something in the day carried the weight of losing my job, and that stayed with you.',
  es: 'Algo en el día llevaba el peso de que me han echado del trabajo, y eso se quedó contigo.',
  'pt-br': 'Havia no dia o peso de a demissão repentina que ainda ecoa em você.',
}

const CLEAN_BODY: Record<string, string> = {
  en: 'The afternoon settled into something quieter than the morning.',
  es: 'La tarde se asentó en algo más tranquilo que la mañana.',
  'pt-br': 'A tarde se acomodou em algo mais quieto do que a manhã.',
}

const LOCALES = ['en', 'es',  'pt-br'] as const

describe('[scanBorrowedProse] verbatim echo', () => {
  it.each(LOCALES)(
    'Given %s prose echoing the injected label verbatim, should report a match',
    (locale) => {
      const matches = scanBorrowedProse({
        title: '',
        body: ECHOING_BODY[locale]!,
        threadPhrases: JOB_THREAD[locale]!,
      })

      expect(matches).toEqual([{ label: JOB_THREAD[locale]![0] }])
    },
  )

  it('Given the label split across title and body, should still report a match', () => {
    const matches = scanBorrowedProse({
      title: 'losing my',
      body: 'job stayed with you today',
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([{ label: 'losing my job' }])
  })

  it('Given case and punctuation differences, should still report a match', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: 'The day carried, LOSING MY JOB!! and little else.',
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([{ label: 'losing my job' }])
  })

})

describe('[scanBorrowedProse] conservative refusals', () => {
  it('Given prose paraphrasing the label with only one shared word, should report nothing', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: 'Something about work stayed heavier than usual today.',
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([])
  })

  it('Given a one-token label, should never report it even if it appears verbatim', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: 'Hoje pesou a demissão que ainda dói.',
      threadPhrases: ['demissão', 'tristeza'],
    })

    expect(matches).toEqual([])
  })

  it('Given only the feeling word appearing in the prose, should report nothing', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: 'Everything today felt flat, in a good way.',
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([])
  })

  it('Given clean prose with no echo, should report nothing', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: CLEAN_BODY['en']!,
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([])
  })

  it('Given no injected thread phrases, should report nothing without scanning', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: ECHOING_BODY['en']!,
      threadPhrases: [],
    })

    expect(matches).toEqual([])
  })

  it('Given an empty title and body, should report nothing', () => {
    const matches = scanBorrowedProse({
      title: '',
      body: '',
      threadPhrases: JOB_THREAD['en']!,
    })

    expect(matches).toEqual([])
  })
})

describe('[logBorrowedProse]', () => {
  const log = (): FastifyBaseLogger => ({ warn: vi.fn() }) as unknown as FastifyBaseLogger

  it('Given echoing prose, should warn once with the event, surface, moodEntryId and label', () => {
    const logger = log()

    const matches = logBorrowedProse({
      surface: 'daily',
      moodEntryId: 'entry-1',
      title: '',
      body: ECHOING_BODY['en']!,
      threadPhrases: JOB_THREAD['en']!,
      log: logger,
    })

    expect(matches).toEqual([{ label: 'losing my job' }])
    expect(logger.warn).toHaveBeenCalledWith(
      {
        event: 'ai.memory.borrowed_prose',
        surface: 'daily',
        moodEntryId: 'entry-1',
        matchCount: 1,
      },
      expect.any(String),
    )
  })

  it('Given clean prose, should return no matches and warn about nothing', () => {
    const logger = log()

    const matches = logBorrowedProse({
      surface: 'daily',
      moodEntryId: 'entry-2',
      title: '',
      body: CLEAN_BODY['en']!,
      threadPhrases: JOB_THREAD['en']!,
      log: logger,
    })

    expect(matches).toEqual([])
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it('Given no logger, should still return the matches without throwing', () => {
    expect(
      logBorrowedProse({
        surface: 'daily',
        moodEntryId: 'entry-3',
        title: '',
        body: ECHOING_BODY['es']!,
        threadPhrases: JOB_THREAD['es']!,
      }),
    ).toEqual([{ label: JOB_THREAD['es']![0] }])
  })
})
