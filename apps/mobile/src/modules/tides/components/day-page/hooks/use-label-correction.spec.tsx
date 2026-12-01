import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { type Models } from '@tides/models'
import { clearQueryStore, getQueryData, setQueryData } from '@tides/react-kit'

const mocks = vi.hoisted(() => ({
  put: vi.fn(),
  show: vi.fn(),
}))

vi.mock('../../../../../core/services/auth', () => ({ apiClient: { put: mocks.put }, useAuth: () => ({ user: { id: 'u1' } }) }))
vi.mock('../../../../../common/components/haze-host', () => ({ useHaze: () => ({ show: mocks.show }) }))
vi.mock('../../../../language', () => ({ useTranslate: () => (key: string) => key }))

import { useLabelCorrection } from './use-label-correction'

const label = (labelId: string): Models.EntryLabel => ({
  labelId,
  kind: 'person',
  key: labelId,
  display: labelId,
  span: labelId,
})

const seed = (labels: Models.EntryLabel[]) =>
  setQueryData<Models.DayExtras>(['day-extras', 'e1'], {
    labels,
    thread: null,
    replies: [],
    canReply: false,
    support: false,
  })

const labelIds = () => getQueryData<Models.DayExtras>(['day-extras', 'e1'])?.labels.map((entry) => entry.labelId)

let api: ReturnType<typeof useLabelCorrection> | null = null

const Probe = () => {
  api = useLabelCorrection('e1')
  return null
}

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  let reject!: (reason: unknown) => void
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve
    reject = onReject
  })
  return { promise, resolve, reject }
}

describe('[useLabelCorrection]', () => {
  beforeEach(() => {
    clearQueryStore()
    mocks.put.mockReset()
    mocks.show.mockReset()
    api = null
    act(() => {
      TestRenderer.create(createElement(Probe))
    })
    seed([label('a'), label('b'), label('c')])
  })

  it('Given a removal, should drop the chip at once, then keep the live labels the server returns', async () => {
    const pending = deferred<Models.EntryLabel[]>()
    mocks.put.mockReturnValue(pending.promise)

    let done!: Promise<boolean>
    act(() => {
      done = api!.remove('b')
    })
    expect(labelIds()).toEqual(['a', 'c'])
    expect(mocks.put).toHaveBeenCalledWith('/mood-entries/e1/labels/b', { removed: true })

    await act(async () => {
      pending.resolve([label('a'), label('c')])
      await done
    })
    expect(await done).toBe(true)
    expect(labelIds()).toEqual(['a', 'c'])
    expect(mocks.show).not.toHaveBeenCalled()
  })

  it('Given a removal that fails, should put the chip back where it was and show the haze', async () => {
    mocks.put.mockRejectedValue(new Error('offline'))

    let ok = true
    await act(async () => {
      ok = await api!.remove('b')
    })

    expect(ok).toBe(false)
    expect(labelIds()).toEqual(['a', 'b', 'c'])
    expect(mocks.show).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'day.label.failed.haze', tone: 'unmet' }),
    )
  })

  it('Given an undo, should bring the chip back at once and send removed false', async () => {
    mocks.put.mockResolvedValueOnce([label('a'), label('c')])
    await act(async () => {
      await api!.remove('b')
    })

    const pending = deferred<Models.EntryLabel[]>()
    mocks.put.mockReturnValue(pending.promise)
    let done!: Promise<boolean>
    act(() => {
      done = api!.restore('b')
    })
    expect(labelIds()).toEqual(['a', 'b', 'c'])
    expect(mocks.put).toHaveBeenLastCalledWith('/mood-entries/e1/labels/b', { removed: false })

    await act(async () => {
      pending.resolve([label('a'), label('b'), label('c')])
      await done
    })
    expect(labelIds()).toEqual(['a', 'b', 'c'])
  })

  it('Given an undo that fails, should take the chip away again and show the haze', async () => {
    mocks.put.mockResolvedValueOnce([label('a'), label('c')])
    await act(async () => {
      await api!.remove('b')
    })
    mocks.put.mockRejectedValue(new Error('offline'))

    await act(async () => {
      await api!.restore('b')
    })

    expect(labelIds()).toEqual(['a', 'c'])
    expect(mocks.show).toHaveBeenCalledTimes(1)
  })

  it('Given an undo for a label that was never removed, should send nothing', async () => {
    let ok = true
    await act(async () => {
      ok = await api!.restore('a')
    })

    expect(ok).toBe(false)
    expect(mocks.put).not.toHaveBeenCalled()
  })
  it('refreshes overview, open threads and kept thread after a correction or its undo', async () => {
    seed([label('Marta')])
    mocks.put.mockResolvedValue([])
    for (const key of ['echoes-overview', 'open-threads', 'kept-thread']) setQueryData([key, 'u1'], {})
    await act(async () => { await api!.remove('Marta') })
    for (const key of ['echoes-overview', 'open-threads', 'kept-thread']) expect(getQueryData([key, 'u1'])).toBeUndefined()
    for (const key of ['echoes-overview', 'open-threads', 'kept-thread']) setQueryData([key, 'u1'], {})
    mocks.put.mockResolvedValue([label('Marta')])
    await act(async () => { await api!.restore('Marta') })
    for (const key of ['echoes-overview', 'open-threads', 'kept-thread']) expect(getQueryData([key, 'u1'])).toBeUndefined()
  })

})
