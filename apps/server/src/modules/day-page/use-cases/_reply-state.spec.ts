import type { EntryReply } from '@prisma/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { canReply, replyStateOf } from './_reply-state'

const reply = (turn: number, overrides: Partial<EntryReply> = {}): EntryReply => ({
  id: `r${turn}`,
  userId: 'u',
  moodEntryId: 'e',
  turn,
  clientTurnId: `c${turn}`,
  text: 'x',
  answer: null,
  answerSource: null,
  safetyFlag: false,
  locale: 'es',
  createdAt: new Date('2026-10-27T10:00:00.000Z'),
  answeredAt: null,
  ...overrides,
})

const ENTRY = { reflection: 'Palabras.', safetyFlag: false }
const USER = { email: 'a@b.c', aiReflectionsEnabled: true }

describe('[reply state]', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('Given ENTRY_REPLY admins and a non-admin, should not allow a reply', () => {
    vi.stubEnv('ENTRY_REPLY', 'admins')
    vi.stubEnv('ADMIN_EMAILS', 'boss@tides.test')

    expect(canReply(ENTRY, USER, [])).toBe(false)
    expect(canReply(ENTRY, { ...USER, email: 'boss@tides.test' }, [])).toBe(true)
  })

  it('Given the flag off, should not allow a reply', () => {
    expect(canReply(ENTRY, USER, [])).toBe(false)
  })

  it('Given one turn and all conditions met, should allow; given two, should not', () => {
    vi.stubEnv('ENTRY_REPLY', 'all')

    expect(canReply(ENTRY, USER, [reply(1)])).toBe(true)
    expect(canReply(ENTRY, USER, [reply(1), reply(2)])).toBe(false)
  })

  it('Given a flagged turn, should report support and close replies, turns in order', () => {
    vi.stubEnv('ENTRY_REPLY', 'all')

    const state = replyStateOf(ENTRY, USER, [reply(2, { safetyFlag: true }), reply(1)])

    expect(state.replies.map((turn) => turn.turn)).toEqual([1, 2])
    expect(state.support).toBe(true)
    expect(state.canReply).toBe(false)
  })
})
