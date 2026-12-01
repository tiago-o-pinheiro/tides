import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { clearQueryStore } from '@tides/react-kit'
import { type Models } from '@tides/models'

const mocks = vi.hoisted(() => ({
  blob: null as unknown,
  userId: 'user-1' as string | null,
  get: vi.fn(),
}))

vi.mock('../../../../core/services/auth', () => ({
  apiClient: { get: (...args: unknown[]) => mocks.get(...args) },
  useAuth: () => ({ user: mocks.userId === null ? null : { id: mocks.userId } }),
}))

vi.mock('../../../../core/services/cache', () => ({
  affectFieldCache: {
    read: () => mocks.blob,
    write: (value: unknown) => {
      mocks.blob = value
    },
    isHydrated: () => true,
    whenHydrated: async () => {},
  },
}))

import {
  AFFECT_FIELD_STALE_AFTER_MS,
  useAffectField,
  type AffectFieldState,
} from './use-affect-field'

const entry = (
  id: string,
  overrides: Partial<Models.AffectFieldEntry> = {},
): Models.AffectFieldEntry => ({
  id,
  capturedAt: `2026-08-${id.padStart(2, '0')}T09:00:00.000Z`,
  intensity: 3,
  moodSlot: 2,
  ...overrides,
})

const MS_PER_DAY = 24 * 60 * 60 * 1000

const daysAgo = (days: number): string =>
  new Date(Date.now() - days * MS_PER_DAY).toISOString()

const field = (entries: Models.AffectFieldEntry[]): Models.AffectField => ({
  entries,
  truncated: false,
})

const cachedBlob = (
  entries: Models.AffectFieldEntry[],
  overrides: Partial<{ userId: string; fetchedAt: number; lastAnnouncedEntryId: string | null }> = {},
) => ({
  userId: 'user-1',
  field: field(entries),
  fetchedAt: Date.now(),
  lastAnnouncedEntryId: null,
  ...overrides,
})

const flush = async (): Promise<void> => {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
    await Promise.resolve()
  })
}

const renderHook = async () => {
  let captured: AffectFieldState | null = null
  const Probe = () => {
    captured = useAffectField()
    return null
  }
  let renderer: TestRenderer.ReactTestRenderer | null = null
  await act(async () => {
    renderer = TestRenderer.create(createElement(Probe))
  })
  await flush()
  return {
    state: (): AffectFieldState => captured as AffectFieldState,
    unmount: () => act(() => renderer?.unmount()),
  }
}

beforeEach(() => {
  clearQueryStore()
  mocks.blob = null
  mocks.userId = 'user-1'
  mocks.get.mockReset()
  mocks.get.mockResolvedValue(field([entry('01')]))
})

describe('[useAffectField]', () => {
  it('Given a cache written by another account, should ignore it and never paint that field', async () => {
    mocks.blob = cachedBlob([entry('09'), entry('10')], { userId: 'user-2' })
    let resolveGet: ((value: Models.AffectField) => void) | null = null
    mocks.get.mockReturnValue(
      new Promise<Models.AffectField>((resolve) => {
        resolveGet = resolve
      }),
    )

    const hook = await renderHook()

    expect(hook.state().entries).toEqual([])
    expect(hook.state().hasField).toBe(false)
    expect(hook.state().isLoading).toBe(true)

    await act(async () => {
      resolveGet?.(field([entry('01')]))
    })
    await flush()

    expect(hook.state().entries.map((item) => item.id)).toEqual(['01'])
  })

  it('Given a cached field, should paint it before the network answers', async () => {
    mocks.blob = cachedBlob([entry('05'), entry('06')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
    })
    mocks.get.mockReturnValue(new Promise<Models.AffectField>(() => {}))

    const hook = await renderHook()

    expect(hook.state().entries.map((item) => item.id)).toEqual(['05', '06'])
    expect(hook.state().source).toBe('cache')
    expect(hook.state().revision).toBe(1)
    expect(hook.state().isFirstPaint).toBe(true)
    expect(hook.state().isLoading).toBe(false)
    expect(hook.state().isRevalidating).toBe(true)
  })

  it('Given a cache younger than the staleness window, should not call the endpoint', async () => {
    mocks.blob = cachedBlob([entry('05')], {
      fetchedAt: Date.now() - (AFFECT_FIELD_STALE_AFTER_MS - 1000),
    })

    const hook = await renderHook()

    expect(mocks.get).not.toHaveBeenCalled()
    expect(hook.state().entries.map((item) => item.id)).toEqual(['05'])
    expect(hook.state().isRevalidating).toBe(false)
  })

  it('Given a cache exactly at the staleness window, should refetch', async () => {
    mocks.blob = cachedBlob([entry('05')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
    })

    await renderHook()

    expect(mocks.get).toHaveBeenCalledWith('/mood-entries/field')
  })

  it('Given fresh data that differs, should raise the revision so the component cross-fades instead of remounting', async () => {
    mocks.blob = cachedBlob([entry('05')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
    })
    mocks.get.mockResolvedValue(field([entry('05'), entry('06')]))

    const hook = await renderHook()

    expect(hook.state().revision).toBe(2)
    expect(hook.state().isFirstPaint).toBe(false)
    expect(hook.state().source).toBe('network')
    expect(hook.state().entries.map((item) => item.id)).toEqual(['05', '06'])
  })

  it('Given fresh data identical to the cache, should hold the revision so nothing cross-fades', async () => {
    mocks.blob = cachedBlob([entry('05')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
    })
    mocks.get.mockResolvedValue(field([entry('05')]))

    const hook = await renderHook()

    expect(mocks.get).toHaveBeenCalledTimes(1)
    expect(hook.state().revision).toBe(1)
  })

  it('Given a refetch that fails while a cache is painted, should keep the cache and never report an empty field', async () => {
    mocks.blob = cachedBlob([entry('05'), entry('06')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
    })
    mocks.get.mockRejectedValue(new Error('offline'))

    const hook = await renderHook()

    expect(hook.state().hasError).toBe(true)
    expect(hook.state().hasField).toBe(true)
    expect(hook.state().isLoading).toBe(false)
    expect(hook.state().entries.map((item) => item.id)).toEqual(['05', '06'])
  })

  it('Given a failed fetch with no cache, should report the error with nothing painted', async () => {
    mocks.get.mockRejectedValue(new Error('offline'))

    const hook = await renderHook()

    expect(hook.state().hasError).toBe(true)
    expect(hook.state().hasField).toBe(false)
    expect(hook.state().isLoading).toBe(false)
    expect(hook.state().entries).toEqual([])
  })

  it('Given a newest entry never announced, should offer the arrival once and never again for that id', async () => {
    mocks.get.mockResolvedValue(
      field([entry('05'), entry('06', { capturedAt: daysAgo(0) })]),
    )

    const hook = await renderHook()

    expect(hook.state().newestEntryId).toBe('06')
    expect(hook.state().shouldAnnounceArrival).toBe(true)

    await act(async () => {
      hook.state().markArrivalAnnounced()
    })

    expect(hook.state().shouldAnnounceArrival).toBe(false)
    expect((mocks.blob as { lastAnnouncedEntryId: string }).lastAnnouncedEntryId).toBe('06')

    hook.unmount()
    clearQueryStore()
    const remounted = await renderHook()

    expect(remounted.state().newestEntryId).toBe('06')
    expect(remounted.state().shouldAnnounceArrival).toBe(false)
  })

  it('Given a newer entry after an announced one, should offer the arrival again for the new id', async () => {
    mocks.blob = cachedBlob([entry('05')], {
      fetchedAt: Date.now() - AFFECT_FIELD_STALE_AFTER_MS,
      lastAnnouncedEntryId: '05',
    })
    mocks.get.mockResolvedValue(
      field([entry('05'), entry('06', { capturedAt: daysAgo(0) })]),
    )

    const hook = await renderHook()

    expect(hook.state().newestEntryId).toBe('06')
    expect(hook.state().shouldAnnounceArrival).toBe(true)
  })

  it.each([0, 1, 2])(
    'Given an unannounced newest entry %i local days old, should offer the arrival',
    async (days) => {
      mocks.get.mockResolvedValue(field([entry('06', { capturedAt: daysAgo(days) })]))

      const hook = await renderHook()

      expect(hook.state().newestCapturedAt).toBe(hook.state().entries[0]?.capturedAt)
      expect(hook.state().shouldAnnounceArrival).toBe(true)
    },
  )

  it('Given an unannounced newest entry three local days old, should withhold the arrival', async () => {
    mocks.get.mockResolvedValue(field([entry('06', { capturedAt: daysAgo(3) })]))

    const hook = await renderHook()

    expect(hook.state().newestEntryId).toBe('06')
    expect(hook.state().shouldAnnounceArrival).toBe(false)
  })

  it('Given an archive restored on a new device, should withhold the arrival over a forty-day-old newest entry', async () => {
    mocks.get.mockResolvedValue(field([entry('06', { capturedAt: daysAgo(40) })]))

    const hook = await renderHook()

    expect(hook.state().shouldAnnounceArrival).toBe(false)
  })

  it('Given a recent newest entry already announced, should withhold the arrival', async () => {
    mocks.blob = cachedBlob([entry('06', { capturedAt: daysAgo(0) })], {
      fetchedAt: Date.now() - (AFFECT_FIELD_STALE_AFTER_MS - 1000),
      lastAnnouncedEntryId: '06',
    })

    const hook = await renderHook()

    expect(hook.state().shouldAnnounceArrival).toBe(false)
  })

  it('Given a device clock running ahead, should still offer the arrival for a future-dated newest entry', async () => {
    mocks.get.mockResolvedValue(field([entry('06', { capturedAt: daysAgo(-1) })]))

    const hook = await renderHook()

    expect(hook.state().shouldAnnounceArrival).toBe(true)
  })
})
