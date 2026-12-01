import type { Models } from '@tides/models'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const insightGetManyMock = vi.fn()
const insightUpdateMock = vi.fn()

vi.mock('../repositories/insight-item.repository', () => ({
  InsightItemRepository: class {
    getMany = insightGetManyMock
    update = insightUpdateMock
  },
}))

const { ReleaseQuotedEchoesUseCase } = await import('./release-quoted-echoes.use-case')

const QUOTE = 'No sé si llamarla o esperar a que se le pase.'

const READING: Models.InsightReading = {
  version: 1,
  paragraphs: ['Laura te ha llamado esta tarde.', 'El domingo sigue sin nombrarse.'],
  echo: {
    text: QUOTE,
    moodEntryId: 'source-entry',
    localDayKey: '2026-10-06',
    lead: 'Hace dos semanas, Laura no te hablaba.',
    after: 1,
  },
  question: '¿Qué te gustaría decir tú primero?',
  care: false,
}

const row = (id: string, readingJson: unknown, locale = 'es') => ({ id, locale, readingJson })

const release = (source: { reflection: string; safetyFlag: boolean } | null) =>
  new ReleaseQuotedEchoesUseCase().execute({ userId: 'user-1', moodEntryId: 'source-entry', source })

describe('[ReleaseQuotedEchoesUseCase]', () => {
  beforeEach(() => {
    insightGetManyMock.mockReset().mockResolvedValue([row('reading-1', READING)])
    insightUpdateMock.mockReset().mockResolvedValue({})
  })

  it('Given a source entry, should look only for this user\'s daily readings that quote it', async () => {
    await release(null)

    expect(insightGetManyMock).toHaveBeenCalledWith({
      where: {
        userId: 'user-1',
        cadence: 'daily',
        readingJson: { path: ['echo', 'moodEntryId'], equals: 'source-entry' },
      },
      select: { id: true, locale: true, readingJson: true },
    })
  })

  it('Given the source entry is gone, should drop the echo and recompose the shipped body without it', async () => {
    await expect(release(null)).resolves.toBe(1)

    expect(insightUpdateMock).toHaveBeenCalledWith({
      where: { id: 'reading-1' },
      data: {
        readingJson: { ...READING, echo: null },
        body: 'Laura te ha llamado esta tarde.\n\nEl domingo sigue sin nombrarse.\n\n¿Qué te gustaría decir tú primero?',
      },
    })
  })

  it('Given an edit that removed the quoted sentence, should drop the echo', async () => {
    await expect(release({ reflection: 'Al final la llamé y hablamos un rato.', safetyFlag: false })).resolves.toBe(1)
    expect(insightUpdateMock).toHaveBeenCalledOnce()
  })

  it('Given an edit that kept the quoted sentence word for word, should leave the reading as it was', async () => {
    await expect(release({ reflection: `Hoy otra vez. ${QUOTE} Ya veré.`, safetyFlag: false })).resolves.toBe(0)
    expect(insightUpdateMock).not.toHaveBeenCalled()
  })

  it('Given an edit that changed one word of the quoted sentence, should drop the echo', async () => {
    await expect(
      release({ reflection: 'No sé si llamarla o esperar a que se me pase.', safetyFlag: false }),
    ).resolves.toBe(1)
  })

  it('Given the source is now flagged, should drop the echo even though the sentence is still there', async () => {
    await expect(release({ reflection: QUOTE, safetyFlag: true })).resolves.toBe(1)
  })

  it('Given a stored row that does not read as a reading quoting this entry, should leave it alone', async () => {
    insightGetManyMock.mockResolvedValue([
      row('broken', { paragraphs: 'x' }),
      row('other-source', { ...READING, echo: { ...READING.echo, moodEntryId: 'another-entry' } }),
    ])

    await expect(release(null)).resolves.toBe(0)
    expect(insightUpdateMock).not.toHaveBeenCalled()
  })

  it('Given readings in different locales, should recompose each with its own quote marks gone', async () => {
    insightGetManyMock.mockResolvedValue([row('es', READING, 'es'), row('en', READING, 'en')])

    await expect(release(null)).resolves.toBe(2)
    for (const [call] of insightUpdateMock.mock.calls) {
      expect(call.data.body).not.toMatch(/[«»“”]/u)
    }
  })
})
