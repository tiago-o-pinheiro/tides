import { Prisma } from '@prisma/client'
import { FormatRegistry } from '@sinclair/typebox'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
const spies = vi.hoisted(() => ({
  user: vi.fn(),
  get: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  edit: vi.fn(),
  moderate: vi.fn(),
  enqueue: vi.fn(),
}))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = spies.user
  },
}))
vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryRepository: class {
    getUnique = spies.get
    create = spies.create
    update = spies.update
    saveTextEdit = spies.edit
  },
}))
vi.mock('../../../services/ai/moderation-client', () => ({ screenSelfHarm: spies.moderate }))
vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({ enqueue: spies.enqueue }))
import { dreamMemoryConfig } from '../../../services/day-page/dream-memory-config'
import { CreateDreamEntryUseCase } from './create-dream-entry.use-case'
import { UpdateDreamEntryUseCase } from './update-dream-entry.use-case'
import { dreamScreenFields, screenDream } from './_screen-dream'
import { dreamTextHash } from './_dream-memory-gates'
FormatRegistry.Set('date-time', (s) => Number.isFinite(Date.parse(s)))
FormatRegistry.Set('date', (s) => /^\d{4}-\d{2}-\d{2}$/.test(s))
const instant = new Date('2026-10-29T10:00:00Z')
const range = { from: '2026-10-29T00:00:00Z', to: '2026-10-30T00:00:00Z' }
const input = {
  text: 'I saw Ana by the river.',
  descriptor: 'calm',
  moodSlot: 2,
  capturedAt: instant.toISOString(),
}
const row = {
  ...input,
  id: 'dream',
  userId: 'owner',
  localDayKey: '2026-10-29',
  capturedAt: instant,
  createdAt: instant,
  updatedAt: instant,
  safetyFlag: null,
}
beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(instant)
  for (const spy of Object.values(spies)) spy.mockReset()
  vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('all')
  spies.user.mockResolvedValue({
    email: 'owner@example.invalid',
    aiReflectionsEnabled: true,
    dreamJournalEnabled: true,
  })
  spies.get.mockResolvedValue(null)
  spies.moderate.mockResolvedValue(false)
  spies.enqueue.mockReturnValue(true)
  spies.create.mockImplementation(async ({ data }) => ({ ...row, ...data }))
  spies.update.mockImplementation(async ({ data }) => ({ ...row, ...data }))
  spies.edit.mockImplementation(async (_owner, existing, data, screen) => ({
    ...existing,
    ...data,
    ...dreamScreenFields(screen, existing.safetyFlag),
  }))
})
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
})
describe('dream screening gates and saves', () => {
  it.each(
    (['off', 'admins', 'all'] as const).flatMap((mode) =>
      [false, true].flatMap((ai) =>
        [false, true].flatMap((dreams) =>
          [false, true].map((admin) => ({ mode, ai, dreams, admin })),
        ),
      ),
    ),
  )(
    'gates matrix $mode AI=$ai dreams=$dreams admin=$admin',
    async ({ mode, ai, dreams, admin }) => {
      vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue(mode)
      vi.stubEnv('ADMIN_EMAILS', 'admin@example.invalid')
      spies.user.mockResolvedValue({
        email: admin ? 'admin@example.invalid' : 'owner@example.invalid',
        aiReflectionsEnabled: ai,
        dreamJournalEnabled: dreams,
      })
      await new CreateDreamEntryUseCase().execute('owner', input, range)
      const expected = ai && dreams && (mode === 'all' || (mode === 'admins' && admin))
      expect(spies.moderate).toHaveBeenCalledTimes(expected ? 1 : 0)
      expect(spies.enqueue).toHaveBeenCalledTimes(expected ? 1 : 0)
      expect(spies.create).toHaveBeenCalledOnce()
    },
  )
  it('accepts an admin case-insensitively and has no legal-version gate', async () => {
    vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('admins')
    vi.stubEnv('ADMIN_EMAILS', 'OWNER@example.invalid')
    await new CreateDreamEntryUseCase().execute('owner', input, range)
    expect(spies.moderate).toHaveBeenCalledOnce()
  })
  it('screens the full 5,000 characters before saving text and verdict together', async () => {
    const text = 'a'.repeat(5000)
    await new CreateDreamEntryUseCase().execute('owner', { ...input, text }, range)
    expect(spies.moderate.mock.calls[0]![0]).toBe(text)
    expect(spies.moderate.mock.invocationCallOrder[0]).toBeLessThan(
      spies.create.mock.invocationCallOrder[0]!,
    )
    expect(spies.create.mock.calls[0]![0].data).toMatchObject({
      text,
      safetyFlag: false,
      screenedTextHash: dreamTextHash(text),
      screenedAt: instant,
    })
  })
  it.each([false, true, null])('saves verdict %s without awaiting extraction', async (verdict) => {
    spies.moderate.mockResolvedValue(verdict)
    const saved = await new CreateDreamEntryUseCase().execute('owner', input, range)
    expect(saved.text).toBe(input.text)
    expect(saved.support).toBe(verdict === true ? true : undefined)
    expect(spies.enqueue).toHaveBeenCalledTimes(verdict === true ? 0 : 1)
    expect(spies.create.mock.calls[0]![0].data.screenedAt).toEqual(
      verdict === null ? null : instant,
    )
  })
  it('does not spend on duplicate POST', async () => {
    spies.get.mockResolvedValue(row)
    await expect(
      new CreateDreamEntryUseCase().execute('owner', input, range),
    ).rejects.toMatchObject({ statusCode: 409 })
    expect(spies.moderate).not.toHaveBeenCalled()
    expect(spies.enqueue).not.toHaveBeenCalled()
  })
  it.each([{ descriptor: 'bright' }, { text: input.text }])(
    'does not spend on unchanged or word-only PATCH %j',
    async (patch) => {
      spies.get.mockResolvedValue(row)
      await new UpdateDreamEntryUseCase().execute('owner', row.id, patch, range)
      expect(spies.moderate).not.toHaveBeenCalled()
      expect(spies.enqueue).not.toHaveBeenCalled()
    },
  )
  it.each([499, 500])(
    'keeps stored long text for legacy %i cut and still changes the word',
    async (length) => {
      const text = 'a'.repeat(5000)
      spies.get.mockResolvedValue({ ...row, text })
      await new UpdateDreamEntryUseCase().execute(
        'owner',
        row.id,
        { text: text.slice(0, length), descriptor: 'bright', moodSlot: 4 },
        range,
      )
      expect(spies.update).toHaveBeenCalledWith({
        where: { id: row.id, userId: 'owner' },
        data: { descriptor: 'bright', moodSlot: 4 },
      })
      expect(spies.moderate).not.toHaveBeenCalled()
      expect(spies.enqueue).not.toHaveBeenCalled()
    },
  )
  it('preserves a prior true flag on an unknown re-screen', async () => {
    spies.get.mockResolvedValue({ ...row, safetyFlag: true })
    spies.moderate.mockResolvedValue(null)
    const saved = await new UpdateDreamEntryUseCase().execute(
      'owner',
      row.id,
      { text: 'a different dream' },
      range,
    )
    expect(saved.support).toBe(true)
    expect(spies.enqueue).not.toHaveBeenCalled()
    expect(dreamScreenFields({ verdict: null, textHash: 'hash' }, true)).toEqual({
      safetyFlag: true,
      screenedAt: null,
      screenedTextHash: null,
    })
  })
  it('rechecks account gates after screening before recording a verdict', async () => {
    spies.moderate.mockImplementation(async () => {
      spies.user.mockResolvedValue({ aiReflectionsEnabled: false, dreamJournalEnabled: true })
      return false
    })
    await new CreateDreamEntryUseCase().execute('owner', input, range)
    expect(spies.create.mock.calls[0]![0].data).not.toHaveProperty('screenedAt')
    expect(spies.enqueue).not.toHaveBeenCalled()
  })
  it.each(['P2003', 'P2025'])(
    'returns 404 if account deletion during screening causes %s on save',
    async (code) => {
      spies.moderate.mockImplementation(async () => {
        spies.user.mockResolvedValue(null)
        return false
      })
      spies.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Missing account', {
          code,
          clientVersion: '5.22.0',
        }),
      )
      await expect(
        new CreateDreamEntryUseCase().execute('owner', input, range),
      ).rejects.toMatchObject({ statusCode: 404 })
      expect(spies.enqueue).not.toHaveBeenCalled()
    },
  )
  it('does not contact moderation for a missing account', async () => {
    spies.user.mockResolvedValue(null)
    expect(await screenDream('missing', input.text)).toBeNull()
    expect(spies.moderate).not.toHaveBeenCalled()
  })
})
