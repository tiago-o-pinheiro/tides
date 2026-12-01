import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'

const mocks = vi.hoisted(() => ({
  run: vi.fn(),
  show: vi.fn(),
  platformHasEssays: true,
  userId: 'u1' as string | null,
}))

vi.mock('@tides/ui', () => ({ usePlatformFeature: () => mocks.platformHasEssays }))
vi.mock('../../../../common/components', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../language', () => ({ useTranslate: () => (id: string) => id }))
vi.mock('../../../../core/services/auth', () => ({
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))
vi.mock('../lib/run-essay-action', () => ({ runEssayAction: mocks.run }))

import { useEssayActions } from './use-essay-actions'

const harness = () => {
  let actions: ReturnType<typeof useEssayActions> | null = null
  const Probe = () => {
    actions = useEssayActions()
    return null
  }
  act(() => {
    TestRenderer.create(createElement(Probe))
  })
  return () => actions!
}

describe('[useEssayActions]', () => {
  beforeEach(() => {
    mocks.run.mockReset()
    mocks.show.mockReset()
    mocks.platformHasEssays = true
    mocks.userId = 'u1'
  })

  it('Given each verb, should run its own action on the essay for the signed-in reader', async () => {
    mocks.run.mockResolvedValue('saved')
    const actions = harness()

    await actions().keep('a')
    await actions().unkeep('b')
    await actions().decline('c')
    await actions().restore('d')

    expect(mocks.run.mock.calls.map(([args]) => [args.action, args.essayId, args.userId])).toEqual([
      ['keep', 'a', 'u1'],
      ['unkeep', 'b', 'u1'],
      ['decline', 'c', 'u1'],
      ['restore', 'd', 'u1'],
    ])
  })

  it('Given a write that saved, should stay silent', async () => {
    mocks.run.mockResolvedValue('saved')

    await harness()().keep('a')

    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('Given a write that failed, should offer one quiet haze with no alarm', async () => {
    mocks.run.mockResolvedValue('failed')

    await harness()().keep('a')

    expect(mocks.show).toHaveBeenCalledExactlyOnceWith({
      message: 'you.essay.write-failed',
      tone: 'whisper',
      dedupeKey: 'you.essay.write',
    })
  })

  it('Given the platform has no essays, should write nothing', async () => {
    mocks.platformHasEssays = false

    await harness()().keep('a')

    expect(mocks.run).not.toHaveBeenCalled()
  })

  it('Given nobody is signed in, should write nothing', async () => {
    mocks.userId = null

    await harness()().decline('a')

    expect(mocks.run).not.toHaveBeenCalled()
  })
})
