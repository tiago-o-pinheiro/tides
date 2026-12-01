import { beforeEach, describe, expect, it, vi } from 'vitest'
const spies = vi.hoisted(() => ({
  get: vi.fn(),
  user: vi.fn(),
  update: vi.fn(),
  extract: vi.fn(),
  record: vi.fn(),
  names: vi.fn(),
  enqueue: vi.fn(),
}))
vi.mock('../repositories/dream-entry.repository', () => ({
  DreamEntryRepository: class {
    getUnique = spies.get
  },
}))
vi.mock('../repositories/dream-label-mention.repository', () => ({
  DreamLabelMentionRepository: class {
    transaction = async (work: (tx: unknown) => Promise<unknown>) =>
      work({ dreamEntry: { update: spies.update } })
    lockDream = async () => undefined
  },
}))
vi.mock('../../auth/repositories/user.repository', () => ({
  UserRepository: class {
    getUnique = spies.user
  },
}))
vi.mock('../../day-page/repositories/user-label.repository', () => ({
  UserLabelRepository: class {
    knownNames = spies.names
  },
}))
vi.mock('../../../services/ai/get-memory-extraction', () => ({
  getMemoryExtraction: spies.extract,
}))
vi.mock('./record-dream-labels', () => ({ recordDreamLabels: spies.record }))
vi.mock('../../../services/dispatch-queue/dispatch-queue', () => ({ enqueue: spies.enqueue }))
import { dreamMemoryConfig } from '../../../services/day-page/dream-memory-config'
import { extractDreamMemory, dispatchDreamMemory } from './dispatch-dream-memory'
import { dreamTextHash, DREAM_MEMORY_PROMPT_VERSION } from './_dream-memory-gates'
const text = 'Ana was by the river.'
const hash = dreamTextHash(text)
const row = {
  id: 'dream',
  userId: 'owner',
  text,
  descriptor: 'quiet',
  safetyFlag: null,
  memoryVersions: 0,
  memoryPromptVersion: null,
  labelledTextHash: null,
}
beforeEach(() => {
  vi.restoreAllMocks()
  for (const spy of Object.values(spies)) spy.mockReset()
  vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('all')
  spies.get.mockResolvedValue({ ...row })
  spies.user.mockResolvedValue({
    aiReflectionsEnabled: true,
    dreamJournalEnabled: true,
    language: 'es',
  })
  spies.names.mockResolvedValue(['Ana'])
  spies.update.mockResolvedValue(row)
  spies.extract.mockResolvedValue({ themes: [], people: [] })
  spies.enqueue.mockReturnValue(false)
})
describe('bounded dream extraction', () => {
  it.each([
    { safetyFlag: true },
    { memoryVersions: 4 },
    { text: 'edited' },
    { userId: 'foreign' },
    { memoryPromptVersion: `${DREAM_MEMORY_PROMPT_VERSION}:${hash}` },
    {
      memoryPromptVersion: `${DREAM_MEMORY_PROMPT_VERSION}:${hash},${dreamTextHash('another version')}`,
    },
    { memoryPromptVersion: DREAM_MEMORY_PROMPT_VERSION, labelledTextHash: hash },
  ])('refuses ineligible or already claimed state %j', async (state) => {
    spies.get.mockResolvedValue({ ...row, ...state })
    await extractDreamMemory('owner', 'dream', hash)
    expect(spies.extract).not.toHaveBeenCalled()
    expect(spies.update).not.toHaveBeenCalled()
  })
  it('does not extract a deleted dream', async () => {
    spies.get.mockResolvedValue(null)
    await extractDreamMemory('owner', 'dream', hash)
    expect(spies.extract).not.toHaveBeenCalled()
  })
  it.each(['flag', 'ai', 'dreams'])('rechecks %s just before the provider call', async (gate) => {
    spies.names.mockImplementation(async () => {
      if (gate === 'flag') vi.spyOn(dreamMemoryConfig, 'mode').mockReturnValue('off')
      else
        spies.user.mockResolvedValue({
          aiReflectionsEnabled: gate !== 'ai',
          dreamJournalEnabled: gate !== 'dreams',
        })
      return []
    })
    await extractDreamMemory('owner', 'dream', hash)
    expect(spies.update).toHaveBeenCalledOnce()
    expect(spies.extract).not.toHaveBeenCalled()
  })
  it.each(['deleted', 'edited', 'flagged'])('checks a dream %s while names load', async (state) => {
    spies.names.mockImplementation(async () => {
      spies.get.mockResolvedValue(
        state === 'deleted'
          ? null
          : { ...row, ...(state === 'edited' ? { text: 'new' } : { safetyFlag: true }) },
      )
      return []
    })
    await extractDreamMemory('owner', 'dream', hash)
    expect(spies.extract).not.toHaveBeenCalled()
  })
  it('uses only the dream variant and delegates literal label persistence', async () => {
    await extractDreamMemory('owner', 'dream', hash)
    expect(spies.extract).toHaveBeenCalledWith(
      {
        kind: 'dream',
        text,
        descriptor: 'quiet',
        writtenIn: 'es',
        entryLabels: { knownNames: ['Ana'] },
      },
      undefined,
      'memory-dream',
    )
    expect(spies.update).toHaveBeenCalledWith({
      where: { id: 'dream' },
      data: {
        memoryVersions: { increment: 1 },
        memoryPromptVersion: `${DREAM_MEMORY_PROMPT_VERSION}:${hash}`,
      },
    })
    expect(spies.record).toHaveBeenCalledWith('owner', 'dream', hash, { themes: [], people: [] })
  })
  it.each(['timeout', '429', 'null'])(
    'makes at most one provider attempt on %s',
    async (failure) => {
      if (failure === 'null') spies.extract.mockResolvedValue(null)
      else spies.extract.mockRejectedValue(new Error(failure))
      await extractDreamMemory('owner', 'dream', hash).catch(() => undefined)
      expect(spies.extract).toHaveBeenCalledOnce()
      expect(spies.record).not.toHaveBeenCalled()
    },
  )
  it('drops queue overflow without a claim or a provider call', () => {
    expect(dispatchDreamMemory('owner', 'dream', hash)).toBe(false)
    expect(spies.update).not.toHaveBeenCalled()
    expect(spies.extract).not.toHaveBeenCalled()
  })
})
