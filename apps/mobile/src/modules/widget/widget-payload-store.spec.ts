import { beforeEach, describe, expect, it, vi } from 'vitest'
import { WIDGET_DAY_HORIZON, type WidgetDay, type WidgetPayload } from './payload.types'

const mocks = vi.hoisted(() => {
  const store = new Map<string, string>()
  const appGroupStore = new Map<string, string>()
  return {
    store,
    appGroupStore,
    os: 'android' as 'android' | 'ios',
    getItem: vi.fn(async (key: string) => store.get(key) ?? null),
    setItem: vi.fn(async (key: string, value: string) => {
      store.set(key, value)
    }),
    removeItem: vi.fn(async (key: string) => {
      store.delete(key)
    }),
    extensionStorageSet: vi.fn((key: string, value: unknown) => {
      appGroupStore.set(key, JSON.stringify(value))
    }),
    extensionStorageGet: vi.fn((key: string) => appGroupStore.get(key) ?? null),
    extensionStorageRemove: vi.fn((key: string) => {
      appGroupStore.delete(key)
    }),
  }
})

vi.mock('@react-native-async-storage/async-storage', () => ({
  default: {
    getItem: mocks.getItem,
    setItem: mocks.setItem,
    removeItem: mocks.removeItem,
  },
}))

vi.mock('@bacons/apple-targets', () => ({
  ExtensionStorage: class {
    constructor(_appGroup: string) {}
    set(key: string, value: unknown) {
      mocks.extensionStorageSet(key, value)
    }
    get(key: string) {
      return mocks.extensionStorageGet(key)
    }
    remove(key: string) {
      mocks.extensionStorageRemove(key)
    }
    static reloadWidget() {}
  },
}))

vi.mock('react-native', () => ({
  Platform: {
    get OS() {
      return mocks.os
    },
  },
}))

import {
  clearWidgetPayload,
  readWidgetPayload,
  writeWidgetPayload,
} from './widget-payload-store'

const STORAGE_KEY = 'tides.widget.v1'

const sampleDay = (dayKey: string): WidgetDay => ({
  dayKey,
  skyNoteText: 'A thin moon, softer ground than yesterday.',
  anticipationText: null,
  phaseName: 'Waxing crescent',
  moonSignName: 'Pisces',
  illumination: 0.2,
  waxing: true,
})

const sampleDayKeys = [
  '2026-08-07',
  '2026-08-08',
  '2026-08-09',
  '2026-08-10',
  '2026-08-11',
  '2026-08-12',
  '2026-08-13',
]

const samplePayload: WidgetPayload = {
  version: 1,
  locale: 'en',
  timeZone: 'Europe/Madrid',
  days: sampleDayKeys.map(sampleDay),
  today: { dayKey: '2026-08-07', moodIdx: 2 },
}

describe('[widget-payload-store] Android', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.appGroupStore.clear()
    mocks.os = 'android'
  })

  it('Given a payload written and then read back, should round-trip it exactly', async () => {
    await writeWidgetPayload(samplePayload)
    const read = await readWidgetPayload()
    expect(read).toEqual(samplePayload)
  })

  it('Given no payload has ever been written, should return null', async () => {
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given malformed JSON on disk, should return null rather than throw', async () => {
    mocks.store.set(STORAGE_KEY, '{not valid json')
    await expect(readWidgetPayload()).resolves.toBeNull()
  })

  it('Given a stored payload at a version other than 1, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({ ...samplePayload, version: 2 }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a payload was written and then cleared, should return null on the next read', async () => {
    await writeWidgetPayload(samplePayload)
    await clearWidgetPayload()
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a payload with all-null moon fields (a fully-failed build), should still round-trip', async () => {
    const failedDay: WidgetDay = {
      dayKey: '2026-08-07',
      skyNoteText: null,
      anticipationText: null,
      phaseName: null,
      moonSignName: null,
      illumination: null,
      waxing: null,
    }
    const payload: WidgetPayload = {
      ...samplePayload,
      days: [failedDay, ...sampleDayKeys.slice(1).map(sampleDay)],
      today: null,
    }
    await writeWidgetPayload(payload)
    expect(await readWidgetPayload()).toEqual(payload)
  })

  it('Given a payload that only partially satisfies the shape, should return null rather than the garbage payload', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({ version: 1, days: [42], today: 'garbage' }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given fewer than WIDGET_DAY_HORIZON days, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({ ...samplePayload, days: samplePayload.days.slice(0, WIDGET_DAY_HORIZON - 1) }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a day with a malformed dayKey, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        days: [{ ...samplePayload.days[0], dayKey: '2026/08/07' }, ...samplePayload.days.slice(1)],
      }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a day with illumination outside [0,1], should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        days: [{ ...samplePayload.days[0], illumination: 1.4 }, ...samplePayload.days.slice(1)],
      }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a day with a non-string, non-null skyNoteText, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        days: [{ ...samplePayload.days[0], skyNoteText: 7 }, ...samplePayload.days.slice(1)],
      }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given today with a non-integer moodIdx, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({ ...samplePayload, today: { dayKey: '2026-08-07', moodIdx: 2.5 } }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given today with moodIdx out of the 0..4 range, should return null', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({ ...samplePayload, today: { dayKey: '2026-08-07', moodIdx: 5 } }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given today is explicitly null, should accept it', async () => {
    mocks.store.set(STORAGE_KEY, JSON.stringify({ ...samplePayload, today: null }))
    expect(await readWidgetPayload()).toEqual({ ...samplePayload, today: null })
  })

  it('Given a payload written by an older app version (no moodSlot, no intensity), should still read back — rejecting it would blank both widgets on upgrade', async () => {
    const legacy = { ...samplePayload, today: { dayKey: '2026-08-07', moodIdx: 2 } }
    mocks.store.set(STORAGE_KEY, JSON.stringify(legacy))
    expect(await readWidgetPayload()).toEqual(legacy)
  })

  it('Given today carrying moodSlot and intensity, should round-trip both rather than drop the fields the Today widget reads', async () => {
    const current = {
      ...samplePayload,
      today: { dayKey: '2026-08-07', moodIdx: 2, moodSlot: 2, intensity: 4 },
    }
    mocks.store.set(STORAGE_KEY, JSON.stringify(current))
    expect(await readWidgetPayload()).toEqual(current)
  })

  it('Given a moodSlot outside 0..4, should return null rather than let a bad index reach the word catalogue', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        today: { dayKey: '2026-08-07', moodIdx: 2, moodSlot: 9 },
      }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given an intensity outside 1..5, should return null rather than draw an orb outside the designed size range', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        today: { dayKey: '2026-08-07', moodIdx: 2, intensity: 0 },
      }),
    )
    expect(await readWidgetPayload()).toBeNull()
  })
})

describe('[widget-payload-store] iOS', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.appGroupStore.clear()
    mocks.os = 'ios'
  })

  it('Given a payload written and then read back, should round-trip it exactly via the App Group store, not AsyncStorage', async () => {
    await writeWidgetPayload(samplePayload)
    expect(mocks.setItem).not.toHaveBeenCalled()
    expect(mocks.extensionStorageSet).toHaveBeenCalledWith('tides.widget.v1', samplePayload)

    const read = await readWidgetPayload()
    expect(read).toEqual(samplePayload)
    expect(mocks.getItem).not.toHaveBeenCalled()
  })

  it('Given no payload has ever been written, should return null', async () => {
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given malformed JSON in the App Group store, should return null rather than throw', async () => {
    mocks.appGroupStore.set(STORAGE_KEY, '{not valid json')
    await expect(readWidgetPayload()).resolves.toBeNull()
  })

  it('Given a stored payload at a version other than 1, should return null', async () => {
    mocks.appGroupStore.set(STORAGE_KEY, JSON.stringify({ ...samplePayload, version: 2 }))
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a payload was written and then cleared, should return null on the next read', async () => {
    await writeWidgetPayload(samplePayload)
    await clearWidgetPayload()
    expect(mocks.extensionStorageRemove).toHaveBeenCalledWith(STORAGE_KEY)
    expect(mocks.removeItem).not.toHaveBeenCalled()
    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given the native ExtensionStorage bridge throws (module not linked, or the App Group is unprovisioned), should swallow the error rather than reject the caller', async () => {
    mocks.extensionStorageSet.mockImplementationOnce(() => {
      throw new Error('native module unavailable')
    })
    await expect(writeWidgetPayload(samplePayload)).resolves.toBeUndefined()

    mocks.extensionStorageGet.mockImplementationOnce(() => {
      throw new Error('native module unavailable')
    })
    await expect(readWidgetPayload()).resolves.toBeNull()

    mocks.extensionStorageRemove.mockImplementationOnce(() => {
      throw new Error('native module unavailable')
    })
    await expect(clearWidgetPayload()).resolves.toBeUndefined()
  })
})

describe('[widget-payload-store] wire compatibility', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.store.clear()
    mocks.appGroupStore.clear()
    mocks.os = 'android'
  })

  it('Given a payload written before the hemisphere existed, should still validate and read back', async () => {
    mocks.store.set(STORAGE_KEY, JSON.stringify(samplePayload))

    const read = await readWidgetPayload()

    expect(read).not.toBeNull()
    expect(read?.southern).toBeUndefined()
  })

  it('Given a payload carrying the hemisphere, should round-trip it rather than drop it at the validator', async () => {
    const extended: WidgetPayload = { ...samplePayload, southern: true }

    await writeWidgetPayload(extended)

    expect(await readWidgetPayload()).toEqual(extended)
  })

  it('Given a hemisphere flag of the wrong type, should reject the payload rather than draw a limb from a truthy string', async () => {
    mocks.store.set(STORAGE_KEY, JSON.stringify({ ...samplePayload, southern: 'south' }))

    expect(await readWidgetPayload()).toBeNull()
  })

  it('Given a payload from a build that still wrote the retired short whispers, should read it rather than reject a day it no longer declares', async () => {
    mocks.store.set(
      STORAGE_KEY,
      JSON.stringify({
        ...samplePayload,
        days: samplePayload.days.map((day, index) =>
          index === 0
            ? { ...day, skyNoteShortText: 'A thin moon.', anticipationShortText: null }
            : day,
        ),
      }),
    )

    const read = await readWidgetPayload()

    expect(read).not.toBeNull()
    expect(read?.days[0]?.skyNoteText).toBe(samplePayload.days[0]?.skyNoteText)
  })
})
