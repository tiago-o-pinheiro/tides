import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({ get: vi.fn() }))

vi.mock('../../../../../core/services/auth', () => ({ apiClient: { get: mocks.get } }))

import { useLabelPage } from './use-label-page'

const LABEL = { labelId: 'l1', kind: 'person', key: 'marta', display: 'Marta' }

const row = (moodEntryId: string): Models.LabelPageRow => ({
  moodEntryId,
  capturedAt: '2026-10-01T10:00:00.000Z',
  localDayKey: '2026-10-01',
  moodSlot: 2,
  descriptor: '',
  intensity: 3,
  span: moodEntryId,
})

const page = (ids: string[], nextCursor: string | null): Models.LabelPage => ({
  label: LABEL,
  rows: ids.map(row),
  nextCursor,
})

let latest!: ReturnType<typeof useLabelPage>
let renderer!: TestRenderer.ReactTestRenderer

const Probe = ({ labelId }: { labelId: string }) => {
  latest = useLabelPage(labelId)
  return null
}

const mount = async (labelId = 'l1') => {
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe, { labelId }))
  })
}

const ids = () => latest.rows.map((r) => r.moodEntryId)

describe('[useLabelPage]', () => {
  beforeEach(() => {
    mocks.get.mockReset()
  })

  it('Given a label, should load its first page with the page size and no cursor', async () => {
    mocks.get.mockResolvedValueOnce(page(['a', 'b'], 'c1'))

    await mount()

    expect(mocks.get).toHaveBeenCalledWith('/labels/l1/entries?limit=20')
    expect(latest.status).toBe('ready')
    expect(latest.label).toEqual(LABEL)
    expect(ids()).toEqual(['a', 'b'])
  })

  it('Given a next cursor, should load the next page by that cursor and append it', async () => {
    mocks.get.mockResolvedValueOnce(page(['a'], 'c1')).mockResolvedValueOnce(page(['b'], null))
    await mount()

    await act(async () => {
      await latest.load()
    })

    expect(mocks.get).toHaveBeenLastCalledWith('/labels/l1/entries?limit=20&cursor=c1')
    expect(ids()).toEqual(['a', 'b'])
  })

  it('Given the last page, should not ask again', async () => {
    mocks.get.mockResolvedValueOnce(page(['a'], null))
    await mount()

    await act(async () => {
      await latest.load()
    })

    expect(mocks.get).toHaveBeenCalledTimes(1)
  })

  it('Given a page that repeats a row, should keep it once', async () => {
    mocks.get.mockResolvedValueOnce(page(['a', 'b'], 'c1')).mockResolvedValueOnce(page(['b', 'c'], null))
    await mount()

    await act(async () => {
      await latest.load()
    })

    expect(ids()).toEqual(['a', 'b', 'c'])
  })

  it('Given two loads at once, should send one request', async () => {
    let resolve!: (value: Models.LabelPage) => void
    mocks.get.mockResolvedValueOnce(page(['a'], 'c1')).mockReturnValueOnce(
      new Promise<Models.LabelPage>((done) => {
        resolve = done
      }),
    )
    await mount()

    await act(async () => {
      void latest.load()
      void latest.load()
    })
    await act(async () => {
      resolve(page(['b'], null))
    })

    expect(mocks.get).toHaveBeenCalledTimes(2)
  })

  it('Given the first page fails, should say error with no rows, and a retry should load it', async () => {
    mocks.get.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(page(['a'], null))
    await mount()
    expect(latest.status).toBe('error')
    expect(latest.rows).toEqual([])

    await act(async () => {
      await latest.load()
    })

    expect(latest.status).toBe('ready')
    expect(ids()).toEqual(['a'])
  })

  it('Given a later page fails, should keep the rows and retry from the same cursor', async () => {
    mocks.get
      .mockResolvedValueOnce(page(['a'], 'c1'))
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(page(['b'], null))
    await mount()

    await act(async () => {
      await latest.load()
    })
    expect(latest.status).toBe('error')
    expect(ids()).toEqual(['a'])

    await act(async () => {
      await latest.load()
    })

    expect(mocks.get).toHaveBeenLastCalledWith('/labels/l1/entries?limit=20&cursor=c1')
    expect(ids()).toEqual(['a', 'b'])
  })

  it('Given the label changes while a page is in flight, should drop the stale answer', async () => {
    let resolveStale!: (value: Models.LabelPage) => void
    mocks.get
      .mockReturnValueOnce(
        new Promise<Models.LabelPage>((done) => {
          resolveStale = done
        }),
      )
      .mockResolvedValueOnce(page(['fresh'], null))
    await mount('l1')

    await act(async () => {
      renderer.update(createElement(Probe, { labelId: 'l2' }))
    })
    await act(async () => {
      resolveStale(page(['stale'], null))
    })

    expect(ids()).toEqual(['fresh'])
  })
})
