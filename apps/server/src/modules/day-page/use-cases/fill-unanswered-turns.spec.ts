import { describe, expect, it, vi } from 'vitest'
import type { EntryReplyRepository } from '../repositories/entry-reply.repository'
import { fillUnansweredTurns, UNANSWERED_TURN_GRACE_MS } from './fill-unanswered-turns'

const NOW = new Date('2026-10-27T10:00:00.000Z')

const repositoryWith = (rows: Array<{ id: string; turn: number; locale: string }>) => {
  const listUnansweredBefore = vi.fn().mockResolvedValue(rows)
  const setAnswer = vi.fn().mockResolvedValue(undefined)
  return {
    repository: { listUnansweredBefore, setAnswer } as unknown as EntryReplyRepository,
    listUnansweredBefore,
    setAnswer,
  }
}

describe('[fillUnansweredTurns]', () => {
  it('Given turns unanswered past the grace, should write the fallback line for turn 1 and the closing line for turn 2 in each turn locale', async () => {
    const { repository, listUnansweredBefore, setAnswer } = repositoryWith([
      { id: 'r1', turn: 1, locale: 'en' },
      { id: 'r2', turn: 2, locale: 'pt-br' },
    ])

    const filled = await fillUnansweredTurns('entry-1', NOW, repository)

    expect(listUnansweredBefore).toHaveBeenCalledWith(
      'entry-1',
      new Date(NOW.getTime() - UNANSWERED_TURN_GRACE_MS),
    )
    expect(filled).toBe(2)
    expect(setAnswer).toHaveBeenCalledWith('r1', 'Your words are saved here, too.', 'canned', NOW)
    expect(setAnswer).toHaveBeenCalledWith(
      'r2',
      'Fica registrado.',
      'canned',
      NOW,
    )
  })

  it('Given nothing stale, should write nothing', async () => {
    const { repository, setAnswer } = repositoryWith([])

    expect(await fillUnansweredTurns('entry-1', NOW, repository)).toBe(0)
    expect(setAnswer).not.toHaveBeenCalled()
  })
})
