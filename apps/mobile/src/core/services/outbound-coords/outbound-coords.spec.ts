import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { OUTBOUND_COORD_GRID_DEG, snapToGrid } from '@tides/models'
import { withOutboundCoords } from './outbound-coords'

const SRC_ROOT = join(__dirname, '..', '..', '..')

const sourceFilesUnder = (directory: string): string[] =>
  readdirSync(directory).flatMap((name) => {
    const path = join(directory, name)
    if (statSync(path).isDirectory()) return sourceFilesUnder(path)
    return /\.tsx?$/.test(name) && !/\.spec\.tsx?$/.test(name) ? [path] : []
  })

describe('[outbound grid]', () => {
  it('Given the shared grid, should be the one resolution client and server both use', () => {
    expect(OUTBOUND_COORD_GRID_DEG).toBe(0.03)
  })
})

describe('[withOutboundCoords]', () => {
  it('Given every coordinate field the API accepts for the user, should snap all eight', () => {
    const raw = {
      weatherLat: 41.387412,
      weatherLng: 2.168612,
      placeLat: 41.356312,
      placeLng: 2.074891,
      locationLat: 41.356312,
      locationLng: 2.074891,
      birthPlaceLat: 41.387412,
      birthPlaceLng: 2.168612,
    }

    expect(withOutboundCoords(raw)).toEqual({
      weatherLat: 41.4,
      weatherLng: 2.16,
      placeLat: 41.37,
      placeLng: 2.07,
      locationLat: 41.37,
      locationLng: 2.07,
      birthPlaceLat: 41.4,
      birthPlaceLng: 2.16,
    })
  })

  it('Given a device-derived or searched birthplace, should snap it like every other position', () => {
    expect(
      withOutboundCoords({ birthPlace: 'Barcelona, Spain', birthPlaceLat: 41.387412, birthPlaceLng: 2.168612 }),
    ).toEqual({ birthPlace: 'Barcelona, Spain', birthPlaceLat: snapToGrid(41.387412), birthPlaceLng: snapToGrid(2.168612) })
  })

  it('Given a position at 60N, should snap it to the same grid', () => {
    expect(withOutboundCoords({ locationLat: 60.1699, locationLng: 24.9384 })).toEqual({
      locationLat: 60.18,
      locationLng: 24.93,
    })
  })

  it('Given null coordinates and other fields, should pass them through and not mutate the input', () => {
    const body = { locationLat: null, locationLng: null, locationLabel: null }

    expect(withOutboundCoords(body)).toEqual(body)
    const raw = { weatherLat: 41.387412 }
    withOutboundCoords(raw)
    expect(raw.weatherLat).toBe(41.387412)
  })
})

describe('[outbound sites] nothing precise leaves the phone', () => {
  const sendsEntryOrProfile =
    /apiClient\s*\.\s*(post|patch|put)\s*<[^>]*>\(\s*[`'](\/mood-entries(?!\/[^/`'"]+\/(?:labels|thread|replies)(?:[/`'"?]))|\/me['`])/

  it('Given a coordinate-free entry sub-resource, should not be treated as a sender', () => {
    expect(sendsEntryOrProfile.test("apiClient.put<R>(`/mood-entries/${id}/labels/${labelId}`, { removed })")).toBe(false)
    expect(sendsEntryOrProfile.test("apiClient.put<R>(`/mood-entries/${id}/thread`, { choice })")).toBe(false)
    expect(sendsEntryOrProfile.test("apiClient.post<R>(`/mood-entries/${id}/replies`, body)")).toBe(false)
  })

  it('Given a create, an edit, an unknown sub-path or the profile, should still be caught', () => {
    expect(sendsEntryOrProfile.test("apiClient.post<R>('/mood-entries', body)")).toBe(true)
    expect(sendsEntryOrProfile.test("apiClient.patch<R>(`/mood-entries/${id}`, body)")).toBe(true)
    expect(sendsEntryOrProfile.test("apiClient.put<R>(`/mood-entries/${id}/weather`, body)")).toBe(true)
    expect(sendsEntryOrProfile.test("apiClient.patch<R>('/me', body)")).toBe(true)
  })

  it('Given every source file that posts or patches an entry or the profile, should round through withOutboundCoords', () => {
    const offenders = sourceFilesUnder(SRC_ROOT)
      .filter((file) => sendsEntryOrProfile.test(readFileSync(file, 'utf8')))
      .filter((file) => !readFileSync(file, 'utf8').includes('withOutboundCoords('))
      .map((file) => relative(SRC_ROOT, file))

    expect(offenders).toEqual([])
  })

  it('Given the guard itself, should find the known sending sites so it cannot pass vacuously', () => {
    const senders = sourceFilesUnder(SRC_ROOT)
      .filter((file) => sendsEntryOrProfile.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC_ROOT, file))

    expect(senders.length).toBeGreaterThanOrEqual(5)
  })

  it('Given every source file that builds a birth-coordinate body, should hand it to a sender that rounds', () => {
    const buildsBirthCoordinates = /birthPlaceLat:\s*(?!\s)(?!null\b|number\b)/
    const sendsThroughRoundingSender = /patchMeOptimistic\(|patchMe\(|withOutboundCoords\(/
    const offenders = sourceFilesUnder(SRC_ROOT)
      .filter((file) => buildsBirthCoordinates.test(readFileSync(file, 'utf8')))
      .filter((file) => !sendsThroughRoundingSender.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC_ROOT, file))

    expect(offenders).toEqual([])
  })

  it('Given the birth-coordinate guard, should find the birth-place send sites so it cannot pass vacuously', () => {
    const builders = sourceFilesUnder(SRC_ROOT)
      .filter((file) => /birthPlaceLat:\s*(?!\s)(?!null\b|number\b)/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC_ROOT, file))

    expect(builders.length).toBeGreaterThanOrEqual(1)
  })

  it('Given the picker that reads the device position for a birthplace, should leave rounding to the send point', () => {
    const picker = readFileSync(
      join(SRC_ROOT, 'modules/tides/shared/hooks/use-birth-place-picker.ts'),
      'utf8',
    )

    expect(picker).not.toMatch(/apiClient/)
  })
})
