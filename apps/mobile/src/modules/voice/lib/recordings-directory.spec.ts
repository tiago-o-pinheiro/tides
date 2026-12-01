import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  deleteAsync: vi.fn(),
  makeDirectoryAsync: vi.fn(),
  moveAsync: vi.fn(),
}))

const store = vi.hoisted(() => ({ values: new Map<string, string>() }))

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: async (key: string) => store.values.get(key) ?? null,
    setItem: async (key: string, value: string) => void store.values.set(key, value),
  },
}))

vi.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///var/cache/',
  documentDirectory: 'file:///var/documents/',
  deleteAsync: mocks.deleteAsync,
  makeDirectoryAsync: mocks.makeDirectoryAsync,
  moveAsync: mocks.moveAsync,
}))

import { deleteRecording, moveIntoVoiceDirectory, purgeVoiceRecordings, voiceRecordingsDirectory } from './recordings-directory'

describe('[voice recordings directory]', () => {
  beforeEach(() => {
    store.values.clear()
    mocks.deleteAsync.mockReset().mockResolvedValue(undefined)
    mocks.makeDirectoryAsync.mockReset().mockResolvedValue(undefined)
    mocks.moveAsync.mockReset().mockResolvedValue(undefined)
  })

  it('Given the directory, should live under the cache and never the documents', () => {
    expect(voiceRecordingsDirectory()).toBe('file:///var/cache/voice-recordings/')
    expect(voiceRecordingsDirectory()).not.toContain('documents')
  })

  it('Given a finished recording, should move it into the dedicated directory as an m4a', async () => {
    const moved = await moveIntoVoiceDirectory('file:///var/cache/AudioRecorder/abc.m4a')

    expect(moved.startsWith('file:///var/cache/voice-recordings/')).toBe(true)
    expect(moved.endsWith('.m4a')).toBe(true)
    expect(mocks.makeDirectoryAsync).toHaveBeenCalledWith('file:///var/cache/voice-recordings/', { intermediates: true })
    expect(mocks.moveAsync).toHaveBeenCalledWith({ from: 'file:///var/cache/AudioRecorder/abc.m4a', to: moved })
  })

  it('Given the move failing, should keep the original file so the retry still has it', async () => {
    mocks.moveAsync.mockRejectedValue(new Error('disk'))
    expect(await moveIntoVoiceDirectory('file:///var/cache/AudioRecorder/abc.m4a')).toBe('file:///var/cache/AudioRecorder/abc.m4a')
  })

  it('Given a purge, should delete the whole directory idempotently and nothing else', async () => {
    await purgeVoiceRecordings()

    expect(mocks.deleteAsync).toHaveBeenCalledTimes(1)
    expect(mocks.deleteAsync).toHaveBeenCalledWith('file:///var/cache/voice-recordings/', { idempotent: true })
  })

  it('Given the purge failing, should not throw', async () => {
    mocks.deleteAsync.mockRejectedValue(new Error('busy'))
    await expect(purgeVoiceRecordings()).resolves.toBeUndefined()
  })

  it('Given a delete that fails, should stay best-effort but retry that file at the next launch', async () => {
    mocks.deleteAsync.mockRejectedValueOnce(new Error('busy'))
    await expect(deleteRecording('file:///var/cache/voice-recordings/1.m4a')).resolves.toBeUndefined()

    mocks.deleteAsync.mockReset().mockResolvedValue(undefined)
    await purgeVoiceRecordings()

    expect(mocks.deleteAsync).toHaveBeenCalledWith('file:///var/cache/voice-recordings/1.m4a', { idempotent: true })
    expect(mocks.deleteAsync).toHaveBeenCalledWith('file:///var/cache/voice-recordings/', { idempotent: true })
  })

  it('Given a file that is still undeletable at launch, should keep it on the list for the launch after', async () => {
    mocks.deleteAsync.mockRejectedValue(new Error('locked'))
    await deleteRecording('file:///a.m4a')
    await purgeVoiceRecordings()

    mocks.deleteAsync.mockReset().mockResolvedValue(undefined)
    await purgeVoiceRecordings()
    expect(mocks.deleteAsync).toHaveBeenCalledWith('file:///a.m4a', { idempotent: true })
  })

  it('Given a move that failed, should remember the original file for deletion at the next launch', async () => {
    mocks.moveAsync.mockRejectedValue(new Error('disk'))
    await moveIntoVoiceDirectory('file:///var/cache/AudioRecorder/z.m4a')

    mocks.deleteAsync.mockReset().mockResolvedValue(undefined)
    await purgeVoiceRecordings()
    expect(mocks.deleteAsync).toHaveBeenCalledWith('file:///var/cache/AudioRecorder/z.m4a', { idempotent: true })
  })

  it('Given a successful delete, should leave nothing on the list', async () => {
    await deleteRecording('file:///ok.m4a')
    await purgeVoiceRecordings()

    expect(mocks.deleteAsync.mock.calls.filter(([uri]) => uri === 'file:///ok.m4a')).toHaveLength(1)
  })
})
