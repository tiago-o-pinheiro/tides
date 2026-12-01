import { createElement } from 'react'
import TestRenderer, { act } from 'react-test-renderer'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  state: { settled: false, read: null, place: null } as {
    settled: boolean
    labelSettled?: boolean
    read:
      | { status: 'unavailable'; reason: string }
      | { status: 'live'; latitude: number; longitude: number; ageMs: number }
      | null
    place: { label: string; source: 'live' | 'saved'; freshness: string } | null
  },
  refreshAnchorSession: vi.fn(),
  getForegroundPermissionsAsync: vi.fn(),
  requestForegroundPermissionsAsync: vi.fn(),
  notify: null as (() => void) | null,
  patchMeOptimistic: vi.fn(),
}))

vi.mock('expo-location', () => ({
  getForegroundPermissionsAsync: mocks.getForegroundPermissionsAsync,
  requestForegroundPermissionsAsync: mocks.requestForegroundPermissionsAsync,
}))

vi.mock('../../../../../core/services/cache', () => ({
  placeLabelCache: { read: () => null, write: () => {} },
}))

vi.mock('../../../../../core/services/outbox', () => ({
  patchMeOptimistic: (...args: unknown[]) => mocks.patchMeOptimistic(...args),
}))

vi.mock('../../../lib/anchor-session', () => ({
  readAnchorSession: () => mocks.state,
  refreshAnchorSession: mocks.refreshAnchorSession,
  subscribeAnchorSession: (listener: () => void) => {
    mocks.notify = listener
    return () => {
      mocks.notify = null
    }
  },
}))

import { useEntryFlowPlace } from './use-entry-flow-place'

const SAVED_BARCELONA = {
  label: 'Barcelona',
  source: 'saved',
  freshness: 'stale',
} as const

const LIVE_PALMA = { label: 'Palma', source: 'live', freshness: 'fresh' } as const

const PERMISSION_NOT_GRANTED = {
  status: 'unavailable',
  reason: 'permission-not-granted',
} as const

let captured: ReturnType<typeof useEntryFlowPlace> | null = null

const Probe = ({ open }: { open: boolean }) => {
  captured = useEntryFlowPlace(open)
  return null
}

const render = async (open = true): Promise<void> => {
  await act(async () => {
    TestRenderer.create(createElement(Probe, { open }))
  })
}

beforeEach(() => {
  captured = null
  mocks.state = { settled: false, read: null, place: null }
  mocks.notify = null
  mocks.refreshAnchorSession.mockReset()
  mocks.getForegroundPermissionsAsync.mockReset()
  mocks.getForegroundPermissionsAsync.mockResolvedValue({
    status: 'undetermined',
    canAskAgain: true,
  })
  mocks.requestForegroundPermissionsAsync.mockReset()
  mocks.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'granted' })
  mocks.patchMeOptimistic.mockReset()
})

describe('[useEntryFlowPlace]', () => {
  it('Given the read is still in flight, should offer no place and no question', async () => {
    mocks.state = { settled: false, read: null, place: null }

    await render()

    expect(captured?.place).toBeNull()
    expect(captured?.canAsk).toBe(false)
  })

  it('Given only the saved place and no question to ask, should never present it as where the user is', async () => {
    mocks.state = { settled: false, read: null, place: SAVED_BARCELONA }

    await render()

    expect(captured?.place).toBeNull()
  })

  it('Given a device fix was named, should offer it plainly and ask nothing', async () => {
    mocks.state = { settled: true, read: null, place: LIVE_PALMA }

    await render()

    expect(captured?.place).toEqual(LIVE_PALMA)
    expect(captured?.canAsk).toBe(false)
  })

  it('Given the app never got permission and can still ask, should turn the saved place into a question', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }

    await render()

    expect(captured?.canAsk).toBe(true)
    expect(captured?.place).toEqual(SAVED_BARCELONA)
  })

  it('Given permission was refused for good, should offer no place and ask nothing', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    mocks.getForegroundPermissionsAsync.mockResolvedValue({
      status: 'denied',
      canAskAgain: false,
    })

    await render()

    expect(captured?.canAsk).toBe(false)
    expect(captured?.place).toBeNull()
  })

  it('Given permission is granted but no fix arrived, should offer no place and ask nothing', async () => {
    mocks.state = {
      settled: true,
      read: { status: 'unavailable', reason: 'no-fix' },
      place: SAVED_BARCELONA,
    }

    await render()

    expect(captured?.canAsk).toBe(false)
    expect(captured?.place).toBeNull()
    expect(mocks.requestForegroundPermissionsAsync).not.toHaveBeenCalled()
  })

  it('Given the composer merely opens, should never raise the OS prompt on its own', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }

    await render()

    expect(mocks.requestForegroundPermissionsAsync).not.toHaveBeenCalled()
  })

  it('Given the question is answered and permission granted, should read again so the entry can anchor', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    await render()

    await act(async () => {
      captured?.ask()
    })

    expect(mocks.requestForegroundPermissionsAsync).toHaveBeenCalledTimes(1)
    expect(mocks.refreshAnchorSession).toHaveBeenCalledTimes(1)
  })

  it('Given the question is refused, should not read again', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    mocks.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' })
    await render()

    await act(async () => {
      captured?.ask()
    })

    expect(mocks.refreshAnchorSession).not.toHaveBeenCalled()
  })

  it('Given the question was asked once, should never come back within the same flow', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    await render()

    await act(async () => {
      captured?.ask()
    })

    expect(captured?.canAsk).toBe(false)
  })

  it('Given the question was answered, should let the saved place go rather than state it', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    mocks.requestForegroundPermissionsAsync.mockResolvedValue({ status: 'denied' })
    await render()

    await act(async () => {
      captured?.ask()
    })

    expect(captured?.place).toBeNull()
  })

  it('Given no saved place and permission refused once, should offer nothing rather than invent one', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: null }
    mocks.getForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: true })

    await render()

    expect(captured?.place).toBeNull()
    expect(captured?.canAsk).toBe(false)
  })

  it('Given the read settles while the composer is open, should name the place it lands on', async () => {
    mocks.state = { settled: false, read: null, place: null }
    await render()

    mocks.state = { settled: true, read: null, place: LIVE_PALMA }
    await act(async () => {
      mocks.notify?.()
    })

    expect(captured?.place).toEqual(LIVE_PALMA)
  })
})

const LIVE_PALMA_READ = {
  status: 'live',
  latitude: 39.57,
  longitude: 2.65,
  ageMs: 500,
} as const

describe('[useEntryFlowPlace] the place still being read', () => {
  it('Given the city is still being read, should report the place as pending', async () => {
    mocks.state = { settled: true, labelSettled: false, read: LIVE_PALMA_READ, place: null }

    await render()

    expect(captured?.pending).toBe(true)
    expect(captured?.place).toBeNull()
  })

  it('Given the read has settled without a city, should report nothing pending', async () => {
    mocks.state = {
      settled: true,
      labelSettled: true,
      read: { status: 'unavailable', reason: 'no-fix' },
      place: null,
    }

    await render()

    expect(captured?.pending).toBe(false)
  })

  it('Given a city was named, should report nothing pending', async () => {
    mocks.state = { settled: true, labelSettled: true, read: LIVE_PALMA_READ, place: LIVE_PALMA }

    await render()

    expect(captured?.pending).toBe(false)
  })

  it('Given any state, should hand back exactly four values', async () => {
    await render()

    expect(Object.keys(captured ?? {}).sort()).toEqual(['ask', 'canAsk', 'pending', 'place'])
  })
})

describe('[useEntryFlowPlace] the asked-for place becomes the current location', () => {
  it('Given the question resolves to a fresh live place, should save it as the current location', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    await render()

    await act(async () => {
      captured?.ask()
    })

    mocks.state = { settled: true, read: LIVE_PALMA_READ, place: LIVE_PALMA }
    await act(async () => {
      mocks.notify?.()
    })

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
    expect(mocks.patchMeOptimistic).toHaveBeenCalledWith({
      locationLabel: 'Palma',
      locationLat: 39.57,
      locationLng: 2.65,
    })
  })

  it('Given the refreshed read never lands on a live place, should leave the saved location untouched', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    await render()

    await act(async () => {
      captured?.ask()
    })

    mocks.state = {
      settled: true,
      read: { status: 'unavailable', reason: 'no-fix' },
      place: SAVED_BARCELONA,
    }
    await act(async () => {
      mocks.notify?.()
    })

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given a live place arrives without the user ever asking, should leave the saved location untouched', async () => {
    mocks.state = { settled: false, read: null, place: null }
    await render()

    mocks.state = { settled: true, read: LIVE_PALMA_READ, place: LIVE_PALMA }
    await act(async () => {
      mocks.notify?.()
    })

    expect(mocks.patchMeOptimistic).not.toHaveBeenCalled()
  })

  it('Given the live place notifies again, should save only once per ask', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    await render()

    await act(async () => {
      captured?.ask()
    })

    mocks.state = { settled: true, read: LIVE_PALMA_READ, place: LIVE_PALMA }
    await act(async () => {
      mocks.notify?.()
    })
    await act(async () => {
      mocks.notify?.()
    })

    expect(mocks.patchMeOptimistic).toHaveBeenCalledTimes(1)
  })
})

const deferred = <T,>() => {
  let resolve!: (value: T) => void
  const promise = new Promise<T>((res) => {
    resolve = res
  })
  return { promise, resolve }
}

const NOWHERE_YET = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: null }

describe('[useEntryFlowPlace] a new person with no saved place', () => {
  it('Given location was never requested, should offer the question with no place to name', async () => {
    mocks.state = { ...NOWHERE_YET }

    await render()

    expect(captured?.canAsk).toBe(true)
    expect(captured?.place).toBeNull()
    expect(mocks.requestForegroundPermissionsAsync).not.toHaveBeenCalled()
  })

  it('Given one refusal on Android, where the OS still says it may ask again, should never offer the question', async () => {
    mocks.state = { ...NOWHERE_YET }
    mocks.getForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: true })

    await render()

    expect(captured?.canAsk).toBe(false)
  })

  it('Given the label has not settled yet, should wait before offering the question', async () => {
    mocks.state = { ...NOWHERE_YET, labelSettled: false }
    await render()
    expect(captured?.canAsk).toBe(false)

    mocks.state = { ...NOWHERE_YET }
    await act(async () => {
      mocks.notify?.()
    })

    expect(captured?.canAsk).toBe(true)
  })

  it('Given the question is pressed, should hold the place as pending while the OS dialog is up and let it go on a refusal', async () => {
    const answer = deferred<{ status: string }>()
    mocks.requestForegroundPermissionsAsync.mockReturnValue(answer.promise)
    mocks.state = { ...NOWHERE_YET }
    await render()

    await act(async () => {
      captured?.ask()
    })
    expect(captured?.canAsk).toBe(false)
    expect(captured?.pending).toBe(true)

    await act(async () => {
      answer.resolve({ status: 'denied' })
    })
    expect(captured?.pending).toBe(false)
    expect(mocks.refreshAnchorSession).not.toHaveBeenCalled()
  })

  it('Given the question is granted, should stay pending without a gap while the place is read again', async () => {
    const answer = deferred<{ status: string }>()
    mocks.requestForegroundPermissionsAsync.mockReturnValue(answer.promise)
    mocks.refreshAnchorSession.mockImplementation(() => {
      mocks.state = { settled: false, labelSettled: false, read: null, place: null }
      mocks.notify?.()
    })
    mocks.state = { ...NOWHERE_YET }
    await render()

    await act(async () => {
      captured?.ask()
    })
    await act(async () => {
      answer.resolve({ status: 'granted' })
    })

    expect(mocks.refreshAnchorSession).toHaveBeenCalledTimes(1)
    expect(captured?.pending).toBe(true)
  })
})

describe('[useEntryFlowPlace] a saved place keeps its own question', () => {
  it('Given a saved place and an OS that may still ask, should offer the question even after a refusal', async () => {
    mocks.state = { settled: true, labelSettled: true, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }
    mocks.getForegroundPermissionsAsync.mockResolvedValue({ status: 'denied', canAskAgain: true })

    await render()

    expect(captured?.canAsk).toBe(true)
    expect(captured?.place).toEqual(SAVED_BARCELONA)
  })

  it('Given a saved place whose label has not settled, should not flash the question early', async () => {
    mocks.state = { settled: true, labelSettled: false, read: PERMISSION_NOT_GRANTED, place: SAVED_BARCELONA }

    await render()

    expect(captured?.canAsk).toBe(false)
  })
})
