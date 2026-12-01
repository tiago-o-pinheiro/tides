import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  user: { id: 'u1', dreamJournalEnabled: false, entryCount: 3 } as Record<string, unknown> | null,
  carries: true,
  claim: vi.fn(),
  toggle: vi.fn(async (_next: boolean) => {}),
}))

vi.mock('@tides/ui/hooks/use-platform-feature', () => ({ usePlatformFeature: () => mocks.carries }))
vi.mock('../../../../../../common/components', () => ({ useHaze: () => ({}) }))
vi.mock('../../../../../../core/services/auth', () => ({ useAuth: () => ({ user: mocks.user }) }))
vi.mock('../../../../../language', () => ({ useTranslate: () => (key: string) => key }))
vi.mock('../../../../settings-list/hooks/use-dream-journal-toggle', () => ({
  useDreamJournalToggle: () => ({ handleDreamJournalChange: mocks.toggle }),
}))
vi.mock('../dream-intro-state', () => ({
  DREAM_INTRO_MIN_ENTRIES: 3,
  claimDreamIntro: (userId: string) => mocks.claim(userId),
}))

import { useDreamIntro } from './use-dream-intro'

const mount = async () => {
  let result!: ReturnType<typeof useDreamIntro>
  const Probe = () => {
    result = useDreamIntro()
    return null
  }
  await act(async () => {
    TestRenderer.create(createElement(Probe))
  })
  return () => result
}

describe('[useDreamIntro]', () => {
  beforeEach(() => {
    mocks.user = { id: 'u1', dreamJournalEnabled: false, entryCount: 3 }
    mocks.carries = true
    mocks.claim.mockReset()
    mocks.claim.mockResolvedValue(true)
    mocks.toggle.mockClear()
  })

  it('Given three persisted check-ins and dreams off, should present the intro', async () => {
    const intro = await mount()

    expect(mocks.claim).toHaveBeenCalledWith('u1')
    expect(intro().visible).toBe(true)
  })

  it('Given fewer than three persisted check-ins, should not even ask to present it', async () => {
    mocks.user = { id: 'u1', dreamJournalEnabled: false, entryCount: 2 }

    const intro = await mount()

    expect(mocks.claim).not.toHaveBeenCalled()
    expect(intro().visible).toBe(false)
  })

  it('Given dreams already on, should never present it', async () => {
    mocks.user = { id: 'u1', dreamJournalEnabled: true, entryCount: 9 }

    const intro = await mount()

    expect(mocks.claim).not.toHaveBeenCalled()
    expect(intro().visible).toBe(false)
  })

  it('Given a platform without dreams, should never present it', async () => {
    mocks.carries = false

    expect((await mount())().visible).toBe(false)
  })

  it('Given it was already shown on this phone, should stay hidden', async () => {
    mocks.claim.mockResolvedValue(false)

    expect((await mount())().visible).toBe(false)
  })

  it('Given the person taking it, should switch dreams on through the settings path and hide it', async () => {
    const intro = await mount()

    await act(async () => intro().accept())

    expect(mocks.toggle).toHaveBeenCalledWith(true)
    expect(intro().visible).toBe(false)
  })

  it('Given the person saying not now, should hide it without changing any setting', async () => {
    const intro = await mount()

    await act(async () => intro().dismiss())

    expect(mocks.toggle).not.toHaveBeenCalled()
    expect(intro().visible).toBe(false)
  })
})
