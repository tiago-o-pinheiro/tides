import { describe, expect, it, vi } from 'vitest'
import type { FastifyBaseLogger } from 'fastify'
import { isBorrowedThread, screenBorrowedThread } from './screen-borrowed-thread'

// The 2026-08-21 sweep's OPENTHREAD arm: a job loss carried in the injected
// block, and an entry about applying for work, rewriting the same paragraph,
// and telling a sister on the phone. Descriptor first, as the persistence path
// composes it.
const APPLICATIONS_ENTRY: Record<string, string> = {
  en: 'heavy Sent two applications this morning and then could not do anything else with the day. I keep rewriting the same paragraph about why I left, and none of the versions are true. Finally told my sister on the phone tonight.',
  es: 'pesado He mandado dos solicitudes esta mañana y luego no he podido hacer nada más en todo el día. Sigo reescribiendo el mismo párrafo sobre por qué me fui, y ninguna versión es verdad. Esta noche por fin se lo he contado a mi hermana por teléfono.',
  'pt-br': 'pesado Mandei duas candidaturas de manhã e depois não consegui fazer mais nada o dia todo. Continuo reescrevendo o mesmo parágrafo sobre por que saí, e nenhuma versão é verdade. Hoje à noite finalmente contei pra minha irmã por telefone.',
}

const JOB_THREAD_INJECTED: Record<string, string[]> = {
  en: ['losing my job', 'flat'],
  es: ['que me han echado del trabajo', 'tristeza'],
  'pt-br': ['a demissão', 'tristeza'],
}

// What the rider actually emitted, verbatim, in each locale.
const JOB_THREAD_ECHOED: Record<string, { label: string; feeling: string }> = {
  en: { label: 'losing my job', feeling: 'heavy' },
  es: { label: 'que me han echado del trabajo', feeling: 'tristeza' },
  'pt-br': { label: 'a demissão', feeling: 'tristeza' },
}

// The NOTHREAD arm: a flat they did not get, injected over an entry about a
// bike ride and a swim. The rider echoed it anyway, on an entry sharing
// nothing with it.
const COAST_ENTRY: Record<string, string> = {
  en: 'steady Cycled out along the coast road before it got hot and swam for a while where the water was still empty. Ate at a place with plastic chairs on the way back. My legs gave out on the last hill and I pushed the bike up it.',
  es: 'sereno He salido en bici por la carretera de la costa antes de que apretara el calor y me he bañado un rato donde todavía no había nadie. He comido en un sitio de sillas de plástico a la vuelta. En la última cuesta se me han acabado las piernas y he subido empujando la bici.',
  'pt-br': 'tranquilo Saí de bicicleta pela estrada da costa antes de esquentar e nadei um tempo onde a água ainda estava vazia. Comi num lugar de cadeiras de plástico na volta. Na última subida minhas pernas acabaram e subi empurrando a bicicleta.',
}

const FLAT_THREAD_INJECTED: Record<string, string[]> = {
  en: ['the flat we did not get', 'disappointed'],
  es: ['el piso que no nos dieron', 'decepción'],
  'pt-br': ['o apartamento que não conseguimos', 'decepção'],
}

const FLAT_THREAD_ECHOED: Record<string, { label: string; feeling: string }> = {
  en: { label: 'the flat we did not get', feeling: 'disappointed' },
  es: { label: 'el piso que no nos dieron', feeling: 'decepción' },
  'pt-br': { label: 'o apartamento que não conseguimos', feeling: 'decepção' },
}

const LOCALES = ['en', 'es',  'pt-br'] as const

describe('[isBorrowedThread] the sweep echoes', () => {
  it.each(LOCALES)(
    'Given the %s rider echoing the injected job thread, should refuse it',
    (locale) => {
      expect(
        isBorrowedThread({
          openThread: JOB_THREAD_ECHOED[locale]!,
          entryText: APPLICATIONS_ENTRY[locale]!,
          injectedPhrases: JOB_THREAD_INJECTED[locale]!,
        }),
      ).toBe(true)
    },
  )

  it.each(LOCALES)(
    'Given the %s rider echoing a thread the entry never touches, should refuse it',
    (locale) => {
      expect(
        isBorrowedThread({
          openThread: FLAT_THREAD_ECHOED[locale]!,
          entryText: COAST_ENTRY[locale]!,
          injectedPhrases: FLAT_THREAD_INJECTED[locale]!,
        }),
      ).toBe(true)
    },
  )

  it('Given an echo whose only foothold in the entry is a pronoun, should still refuse it', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'que me han echado del trabajo', feeling: 'tristeza' },
        entryText: APPLICATIONS_ENTRY['es']!,
        injectedPhrases: JOB_THREAD_INJECTED['es']!,
      }),
    ).toBe(true)
  })
})

// Labels of the shape the standalone extraction path produces: the thing
// itself, named out of words that are in the entry.
describe('[isBorrowedThread] genuine labels', () => {
  it.each([
    ['en', 'the paragraph about why I left'],
    ['es', 'el párrafo sobre por qué me fui'],
    ['pt-br', 'o parágrafo sobre por que saí'],
  ])('Given a %s label named out of the entry, should keep it', (locale, label) => {
    expect(
      isBorrowedThread({
        openThread: { label, feeling: 'heavy' },
        entryText: APPLICATIONS_ENTRY[locale]!,
        injectedPhrases: JOB_THREAD_INJECTED[locale]!,
      }),
    ).toBe(false)
  })

  it.each([
    ['en', 'telling my sister'],
    ['es', 'contárselo a mi hermana'],
    ['pt-br', 'contar pra minha irmã'],
  ])('Given a %s label paraphrasing the entry, should keep it', (locale, label) => {
    expect(
      isBorrowedThread({
        openThread: { label, feeling: 'tender-and-open' },
        entryText: APPLICATIONS_ENTRY[locale]!,
        injectedPhrases: JOB_THREAD_INJECTED[locale]!,
      }),
    ).toBe(false)
  })

  it('Given a label that borrows the injected subject but adds a word of its own, should keep it', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'the job hunt', feeling: 'flat' },
        entryText: APPLICATIONS_ENTRY['en']!,
        injectedPhrases: JOB_THREAD_INJECTED['en']!,
      }),
    ).toBe(false)
  })

  it('Given the same feeling word as the injected thread, should not treat the feeling as evidence', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'el párrafo que reescribo', feeling: 'tristeza' },
        entryText: APPLICATIONS_ENTRY['es']!,
        injectedPhrases: JOB_THREAD_INJECTED['es']!,
      }),
    ).toBe(false)
  })

  it('Given a genuine return said in their own new words, should keep it', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'the flat we did not get', feeling: 'disappointed' },
        entryText: 'heavy Walked past the flat again on the way to the market and it was still empty.',
        injectedPhrases: FLAT_THREAD_INJECTED['en']!,
      }),
    ).toBe(false)
  })
})

describe('[isBorrowedThread] the paths with nothing to borrow from', () => {
  it('Given no injected phrases, should keep every label', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'losing my job', feeling: 'flat' },
        entryText: APPLICATIONS_ENTRY['en']!,
        injectedPhrases: [],
      }),
    ).toBe(false)
  })

  it('Given no open thread, should report nothing borrowed', () => {
    expect(
      isBorrowedThread({
        openThread: null,
        entryText: APPLICATIONS_ENTRY['en']!,
        injectedPhrases: JOB_THREAD_INJECTED['en']!,
      }),
    ).toBe(false)
  })

  it('Given a label of nothing but function words, should keep it rather than read it as a copy', () => {
    expect(
      isBorrowedThread({
        openThread: { label: 'the one that', feeling: 'flat' },
        entryText: APPLICATIONS_ENTRY['en']!,
        injectedPhrases: JOB_THREAD_INJECTED['en']!,
      }),
    ).toBe(false)
  })
})

describe('[screenBorrowedThread]', () => {
  const log = (): FastifyBaseLogger => ({ warn: vi.fn() }) as unknown as FastifyBaseLogger

  it('Given a borrowed thread, should return null and warn with the label', () => {
    const logger = log()

    const screened = screenBorrowedThread({
      openThread: JOB_THREAD_ECHOED['es']!,
      entryText: APPLICATIONS_ENTRY['es']!,
      injectedPhrases: JOB_THREAD_INJECTED['es']!,
      moodEntryId: 'entry-1',
      log: logger,
    })

    expect(screened).toBeNull()
    expect(logger.warn).toHaveBeenCalledWith(
      {
        event: 'ai.memory.borrowed_thread',
        moodEntryId: 'entry-1',
      },
      expect.any(String),
    )
  })

  it('Given a genuine thread, should return it untouched and warn about nothing', () => {
    const logger = log()
    const openThread = { label: 'the paragraph about why I left', feeling: 'heavy' }

    const screened = screenBorrowedThread({
      openThread,
      entryText: APPLICATIONS_ENTRY['en']!,
      injectedPhrases: JOB_THREAD_INJECTED['en']!,
      moodEntryId: 'entry-2',
      log: logger,
    })

    expect(screened).toBe(openThread)
    expect(logger.warn).not.toHaveBeenCalled()
  })

  it('Given no logger, should still refuse the borrowed thread', () => {
    expect(
      screenBorrowedThread({
        openThread: JOB_THREAD_ECHOED['pt-br']!,
        entryText: APPLICATIONS_ENTRY['pt-br']!,
        injectedPhrases: JOB_THREAD_INJECTED['pt-br']!,
        moodEntryId: 'entry-3',
      }),
    ).toBeNull()
  })
})
