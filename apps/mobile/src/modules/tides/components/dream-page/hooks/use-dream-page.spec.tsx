import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ get: vi.fn(), cached: [] as Models.DreamEntry[] }))
vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))
vi.mock('../../../hooks/dream-list-cache', () => ({ readDreamList: () => mocks.cached }))
import { useDreamPage } from './use-dream-page'

beforeEach(() => { clearQueryStore(); mocks.get.mockReset(); mocks.cached = [] })

describe('[useDreamPage]', () => {
  it('reads matching archived words offline after relaunch without inventing neighbours', async () => {
    const dream = { id: 'd1', text: 'the sea' } as Models.DreamEntry
    mocks.cached = [{ id: 'another' } as Models.DreamEntry, dream]
    mocks.get.mockRejectedValue(new Error('offline'))
    let result!: ReturnType<typeof useDreamPage>
    const Probe = () => { result = useDreamPage('d1'); return null }
    let renderer!: TestRenderer.ReactTestRenderer
    await act(async () => { renderer = TestRenderer.create(createElement(Probe)) })
    expect(result.page?.dream).toEqual(dream)
    expect(result.page?.before).toBeNull()
    expect(result.page?.after).toBeNull()
    expect(result.failed).toBe(false)
    act(() => renderer.unmount())
  })
})
