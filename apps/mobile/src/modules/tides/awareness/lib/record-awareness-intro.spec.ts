import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AWARENESS_CONSENT_VERSIONS } from '@tides/models'

const mocks = vi.hoisted(() => ({
  user: { id: 'user-1', awarenessConsent: 'never-chosen', awarenessIntroShown: false } as Record<string, unknown> | null,
  post: vi.fn(async (_input: unknown): Promise<unknown> => ({})),
  invalidate: vi.fn(),
  writeUserCache: vi.fn(),
  setAuthed: vi.fn((next: Record<string, unknown>) => {
    mocks.user = next
  }),
}))

vi.mock('../../../../core/services/auth', () => ({
  authStore: { getState: () => ({ user: mocks.user }), setAuthed: mocks.setAuthed },
  writeUserCache: mocks.writeUserCache,
}))
vi.mock('../../../language', () => ({ getActiveLanguage: () => 'es' }))
vi.mock('../awareness.api', () => ({ postAwarenessConsent: mocks.post }))
vi.mock('../hooks/use-awareness-view', () => ({ invalidateAwarenessViews: mocks.invalidate }))

import { recordAwarenessIntro } from './record-awareness-intro'

describe('[recordAwarenessIntro]', () => {
  beforeEach(() => {
    mocks.user = { id: 'user-1', awarenessConsent: 'never-chosen', awarenessIntroShown: false }
    mocks.post.mockReset().mockResolvedValue({})
    mocks.invalidate.mockClear()
    mocks.writeUserCache.mockClear()
    mocks.setAuthed.mockClear()
  })

  it('Given Turn it on, should post granted with the locale and version, mark the user, and refresh the views', async () => {
    await recordAwarenessIntro('granted')

    expect(mocks.post).toHaveBeenCalledWith({
      decision: 'granted',
      locale: 'es',
      version: AWARENESS_CONSENT_VERSIONS.es.version,
    })
    expect(mocks.user).toMatchObject({ awarenessConsent: 'granted', awarenessIntroShown: true })
    expect(mocks.writeUserCache).toHaveBeenCalledTimes(1)
    expect(mocks.invalidate).toHaveBeenCalledTimes(1)
  })

  it('Given Skip, should post shown, mark the intro shown, and leave the standing and the views alone', async () => {
    await recordAwarenessIntro('shown')

    expect(mocks.post).toHaveBeenCalledWith(expect.objectContaining({ decision: 'shown' }))
    expect(mocks.user).toMatchObject({ awarenessConsent: 'never-chosen', awarenessIntroShown: true })
    expect(mocks.invalidate).not.toHaveBeenCalled()
  })

  it('Given the post fails, should write nothing locally', async () => {
    mocks.post.mockRejectedValue(new Error('offline'))

    await expect(recordAwarenessIntro('granted')).rejects.toThrow('offline')

    expect(mocks.setAuthed).not.toHaveBeenCalled()
    expect(mocks.invalidate).not.toHaveBeenCalled()
  })

  it('Given another account signed in meanwhile, should not write the answer onto it', async () => {
    mocks.post.mockImplementation(async () => {
      mocks.user = { id: 'user-2' }
      return {}
    })

    await recordAwarenessIntro('granted')

    expect(mocks.setAuthed).not.toHaveBeenCalled()
  })
})
